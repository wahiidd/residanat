
import requests
import re
import sys

url = "https://fmt.rnu.tn/fr/cours-communs-tcem/"
try:
    response = requests.get(url, timeout=10)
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

    with open('scratch/updates.sql', 'w', encoding='utf-8') as f:
        f.write("-- SQL Update for Objective PDF Links\n")
        for num, pdf_link in sorted(mapping.items()):
            f.write(f"UPDATE objectives SET pdf_url = '{pdf_link}' WHERE objective_number = {num};\n")
    print(f"Successfully wrote {len(mapping)} updates to scratch/updates.sql")
        
except Exception as e:
    print(f"Error: {e}")
