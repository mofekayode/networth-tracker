import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/db";
import type { PlaidItem } from "@/generated/prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { public_token } = await req.json();

    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    // Get institution info
    const itemResponse = await plaidClient.itemGet({ access_token: accessToken });
    const institutionId = itemResponse.data.item.institution_id;

    let institutionName = "Unknown";
    if (institutionId) {
      try {
        const instResponse = await plaidClient.institutionsGetById({
          institution_id: institutionId,
          country_codes: ["US" as never],
        });
        institutionName = instResponse.data.institution.name;
      } catch {
        // Use default name
      }
    }

    // Create PlaidItem
    const plaidItem: PlaidItem = await prisma.plaidItem.create({
      data: {
        accessToken,
        institution: institutionName,
      },
    });

    // Get accounts
    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    for (const account of accountsResponse.data.accounts) {
      const isDebt = ["credit", "loan"].includes(account.type);
      await prisma.account.create({
        data: {
          name: account.name,
          type: account.type,
          institution: institutionName,
          plaidAccountId: account.account_id,
          plaidItemId: plaidItem.id,
          currentBalance: account.balances.current || 0,
          isDebt,
        },
      });
    }

    return NextResponse.json({ success: true, institution: institutionName });
  } catch (error: unknown) {
    console.error("Plaid exchange error:", error);
    return NextResponse.json(
      { error: "Failed to exchange token" },
      { status: 500 }
    );
  }
}
