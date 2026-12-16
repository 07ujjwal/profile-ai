from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup

def scrape_site(url="https://support.giva.co/support/home") -> list[dict]:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("[*] Opening Giva support site...")
        page.goto(url)

        retries = 3  # Retry 3 times before failing
        for attempt in range(retries):
            try:
                print(f"[*] Attempt {attempt + 1} to load page...")
                page.wait_for_selector('body', timeout=60000)  # Wait for body tag
                break
            except Exception as e:
                print(f"[!] Timeout on attempt {attempt + 1}: {e}")
                if attempt == retries - 1:
                    print("[!] Failed to load the page after multiple retries.")
                    browser.close()
                    return []

        page.on("load", lambda: print("[*] Page has finished loading."))

        # Get the page content after loading
        page_content = page.content()

        # Parse the HTML using BeautifulSoup
        soup = BeautifulSoup(page_content, "html.parser")
        article_links = set()

        # Extract article links
        for a in soup.find_all("a", href=True):
            href = a["href"]
            if "/support/solutions/articles/" in href:
                full_url = "https://support.giva.co" + href if href.startswith("/") else href
                article_links.add(full_url)

        print(f"[*] Found {len(article_links)} article links. Scraping content...")

        data = []
        for link in article_links:
            page.goto(link)
            article_content = page.content()
            article_soup = BeautifulSoup(article_content, "html.parser")
            article_body = article_soup.find("div", class_="fw-content")
            
            if article_body:
                content = article_body.get_text(separator=' ', strip=True)
                print(f"[*] Scraped content from {link}")
                print(content[:300])  # Print first 300 chars to debug
                data.append({"url": link, "content": content})
            else:
                print(f"[!] No article body found on {link}")

        browser.close()
    return data
