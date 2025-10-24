import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Replace with your Google Sheet URL
    // Format: https://docs.google.com/spreadsheets/d/SHEET_ID/gviz/tq?tqx=out:json&sheet=SHEET_NAME
    const SHEET_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL || '';
    
    if (!SHEET_URL) {
      return NextResponse.json(
        { error: 'Google Sheet URL not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(SHEET_URL, {
      cache: 'no-store', // Don't cache, always get fresh data
    });

    if (!response.ok) {
      throw new Error('Failed to fetch from Google Sheets');
    }

    const text = await response.text();
    
    // Parse Google Sheets JSON response (it's wrapped in a function call)
    const jsonString = text.substring(47).slice(0, -2);
    const data = JSON.parse(jsonString);

    // Extract gold and silver prices from the "1 gram" column (index 3)
    const rows = data.table.rows;
    
    let goldPrice = 6500; // Default fallback
    let silverPrice = 85; // Default fallback
    
    // Row 0 is header, Row 1 is gold, Row 2 is silver
    if (rows.length >= 2) {
      // Gold price from row 1, column 3 (1 gram)
      const goldValue = rows[1]?.c?.[3]?.v;
      if (goldValue !== null && goldValue !== undefined) {
        goldPrice = parseFloat(goldValue);
      }
      
      // Silver price from row 2, column 3 (1 gram)
      if (rows.length >= 3) {
        const silverValue = rows[2]?.c?.[3]?.v;
        if (silverValue !== null && silverValue !== undefined) {
          silverPrice = parseFloat(silverValue);
        }
      }
    }

    return NextResponse.json({
      gold: goldPrice,
      silver: silverPrice,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching rates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rates', gold: 6500, silver: 85 },
      { status: 500 }
    );
  }
}
