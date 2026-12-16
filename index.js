import * as cheerio from 'cheerio';

async function printSecretMessage(docUrl) {
  try {
    // 1. Fetch the HTML content of the Google Doc
    const response = await fetch('https://docs.google.com/document/d/e/2PACX-1vTMOmshQe8YvaRXi6gEPKKlsC6UpFJSMAk4mQjLm_u1gmHdVVTaeh7nBNFBRlui0sTZ-snGwZM4DBCT/pub');
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const html = await response.text();

    // 2. Load HTML into Cheerio and extract table rows
    const $ = cheerio.load(html);
    const points = [];
    let maxX = 0;
    let maxY = 0;

    // Skip the first row (header) using .slice(1)
    $('table tr').slice(1).each((_, row) => {
      const cells = $(row).find('td');
      if (cells.length >= 3) {
        const x = parseInt($(cells[0]).text().trim(), 10);
        const char = $(cells[1]).text().trim();
        const y = parseInt($(cells[2]).text().trim(), 10);

        if (!isNaN(x) && !isNaN(y)) {
          points.push({ x, y, char });
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    });

    // 3. Create a 2D grid filled with spaces
    // Note: y represents rows (height), x represents columns (width)
    const grid = Array.from({ length: maxY + 1 }, () => 
      Array(maxX + 1).fill(' ')
    );

    // 4. Populate the grid with the Unicode characters
    for (const { x, y, char } of points) {
      grid[y][x] = char;
    }

    // 5. Print the grid line by line
    // Note: Standard Cartesian grids have y=0 at the bottom. 
    // If your message appears upside down, use `grid.reverse()` before printing.
    for (const row of grid) {
      console.log(row.join(''));
    }

  } catch (error) {
    console.error('Failed to decode message:', error.message);
  }
}

// Replace with your published Google Doc URL
const GOOGLE_DOC_URL = 'https://docs.google.com/document/d/e/2PACX-1vTMOmshQe8YvaRXi6gEPKKlsC6UpFJSMAk4mQjLm_u1gmHdVVTaeh7nBNFBRlui0sTZ-snGwZM4DBCT/pub';
printSecretMessage(GOOGLE_DOC_URL);
