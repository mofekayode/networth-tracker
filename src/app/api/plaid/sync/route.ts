import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/db";
import type { PlaidItem, Account } from "@/generated/prisma/client";

export async function POST() {
  try {
    const plaidItems: (PlaidItem & { accounts: Account[] })[] = await prisma.plaidItem.findMany({
      include: { accounts: true },
    });

    let totalSynced = 0;

    for (const item of plaidItems) {
      // Check if synced within the last hour
      if (
        item.lastSynced &&
        Date.now() - item.lastSynced.getTime() < 60 * 60 * 1000
      ) {
        continue;
      }

      // Update account balances
      try {
        const balancesResponse = await plaidClient.accountsGet({
          access_token: item.accessToken,
        });

        for (const plaidAccount of balancesResponse.data.accounts) {
          await prisma.account.updateMany({
            where: { plaidAccountId: plaidAccount.account_id },
            data: {
              currentBalance: plaidAccount.balances.current || 0,
            },
          });
        }
      } catch (error) {
        console.error(`Failed to update balances for item ${item.id}:`, error);
      }

      // Sync transactions
      try {
        let cursor = item.cursor || undefined;
        let hasMore = true;

        while (hasMore) {
          const response = await plaidClient.transactionsSync({
            access_token: item.accessToken,
            cursor,
          });

          const { added, modified, removed, next_cursor, has_more } = response.data;

          // Process added transactions
          for (const txn of added) {
            const account = item.accounts.find(
              (a) => a.plaidAccountId === txn.account_id
            );
            if (!account) continue;

            await prisma.transaction.upsert({
              where: { plaidTxnId: txn.transaction_id },
              update: {
                amount: txn.amount,
                name: txn.name,
                category: txn.personal_finance_category?.primary || txn.category?.[0] || null,
                date: new Date(txn.date),
              },
              create: {
                accountId: account.id,
                plaidTxnId: txn.transaction_id,
                amount: txn.amount,
                name: txn.name,
                category: txn.personal_finance_category?.primary || txn.category?.[0] || null,
                date: new Date(txn.date),
              },
            });
            totalSynced++;
          }

          // Process modified transactions
          for (const txn of modified) {
            await prisma.transaction.updateMany({
              where: { plaidTxnId: txn.transaction_id },
              data: {
                amount: txn.amount,
                name: txn.name,
                category: txn.personal_finance_category?.primary || txn.category?.[0] || null,
                date: new Date(txn.date),
              },
            });
          }

          // Process removed transactions
          for (const txn of removed) {
            if (txn.transaction_id) {
              await prisma.transaction.deleteMany({
                where: { plaidTxnId: txn.transaction_id },
              });
            }
          }

          cursor = next_cursor;
          hasMore = has_more;
        }

        // Update cursor and last synced
        await prisma.plaidItem.update({
          where: { id: item.id },
          data: {
            cursor,
            lastSynced: new Date(),
          },
        });
      } catch (error) {
        console.error(`Failed to sync transactions for item ${item.id}:`, error);
      }
    }

    return NextResponse.json({ success: true, totalSynced });
  } catch (error: unknown) {
    console.error("Sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync" },
      { status: 500 }
    );
  }
}
