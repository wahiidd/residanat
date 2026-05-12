
import requests
import re
import io
import os
from pypdf import PdfReader
import sys

# Hide warnings
import logging
logging.getLogger("pypdf").setLevel(logging.ERROR)

# Set encoding
sys.stdout.reconfigure(encoding='utf-8')

def get_pdf_page_count(url):
    try:
        response = requests.get(url, timeout=15)
        if response.status_code == 200:
            with io.BytesIO(response.content) as f:
                reader = PdfReader(f)
                return len(reader.pages)
    except Exception:
        pass
    return None

url_main = "https://fmt.rnu.tn/fr/cours-communs-tcem/"
try:
    response = requests.get(url_main, timeout=10)
    html = response.text
    links = re.findall(r'href="([^"]*\.pdf)"', html)
    
    mapping = {}
    for link in links:
        filename = link.split('/')[-1]
        match = re.match(r'^(\d+)', filename)
        if match:
            num = int(match.group(1))
            if num not in mapping:
                mapping[num] = link

    # We use a file to avoid buffering issues and terminal noise
    with open('scratch/pages_updates.sql', 'w', encoding='utf-8') as f:
        f.write("-- SQL Update for Objective Page Counts\n")
        print(f"Starting processing {len(mapping)} PDFs...")
        for i, (num, pdf_link) in enumerate(sorted(mapping.items())):
            pages = get_pdf_page_count(pdf_link)
            if pages:
                f.write(f"UPDATE objectives SET page_count = {pages} WHERE objective_number = {num};\n")
                f.flush() # Ensure it writes to disk
            if (i+1) % 10 == 0:
                print(f"Processed {i+1}/{len(mapping)}...")
        print("Done!")
            
except Exception as e:
    print(f"Error: {e}")
