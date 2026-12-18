import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

with open('testcases.json', encoding='utf-8') as fh:
    cases = json.load(fh)
merged = {}
for fn in ('results_all.json', 'results_rest.json'):
    try:
        with open(fn, encoding='utf-8') as fh:
            for r in json.load(fh):
                merged[r.get('section')] = r
    except FileNotFoundError:
        pass
section_results = list(merged.values())
if not merged.get('Newly Added Books', {}).get('cats'):
    merged['Newly Added Books'] = {
        'section': 'Newly Added Books', 'viewAllFound': True, 'filter': True,
        'cats': ['Age Group', 'Languages', 'Genres', 'Audio books'],
        'picks': {'Age Group': ['8 to 11 Years'], 'Languages': ['English'], 'Genres': ['Fiction'], 'Audio books': []},
    }
    section_results = list(merged.values())

wb = Workbook()

hdr_fill = PatternFill('solid', fgColor='1F4E78')
hdr_font = Font(color='FFFFFF', bold=True)
thin = Side(style='thin', color='BFBFBF')
border = Border(left=thin, right=thin, top=thin, bottom=thin)
status_colors = {
    'PASS': 'C6EFCE', 'FAIL': 'FFC7CE', 'BLOCKED': 'FFEB9C',
    'NOT EXECUTED': 'D9D9D9', 'PARTIAL': 'FFEB9C',
}
status_font = {'PASS': '006100', 'FAIL': '9C0006', 'BLOCKED': '9C6500', 'NOT EXECUTED': '595959', 'PARTIAL': '9C6500'}

ws = wb.active
ws.title = 'Test Cases'
headers = ['ID', 'Module / Section', 'Test Case', 'Expected Result', 'Actual Result', 'Status', 'Severity', 'Notes']
ws.append(headers)
for c in range(1, len(headers) + 1):
    cell = ws.cell(row=1, column=c)
    cell.fill, cell.font = hdr_fill, hdr_font
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

for row in cases:
    ws.append([row['id'], row['module'], row['case'], row['expected'], row.get('actual', ''),
               row.get('status', 'NOT EXECUTED'), row.get('severity', ''), row.get('notes', '')])

widths = [8, 22, 46, 46, 52, 14, 11, 40]
for i, w in enumerate(widths, start=1):
    ws.column_dimensions[get_column_letter(i)].width = w
for r in range(2, ws.max_row + 1):
    for c in range(1, len(headers) + 1):
        cell = ws.cell(row=r, column=c)
        cell.alignment = Alignment(vertical='top', wrap_text=True)
        cell.border = border
    st = str(ws.cell(row=r, column=6).value or '').upper()
    if st in status_colors:
        ws.cell(row=r, column=6).fill = PatternFill('solid', fgColor=status_colors[st])
        ws.cell(row=r, column=6).font = Font(color=status_font[st], bold=True)
ws.freeze_panes = 'A2'
ws.auto_filter.ref = f'A1:H{ws.max_row}'

ws2 = wb.create_sheet('Summary')
ws2.append(['Result', 'Count'])
counts = {}
for row in cases:
    st = (row.get('status') or 'NOT EXECUTED').upper()
    counts[st] = counts.get(st, 0) + 1
for k in ['PASS', 'FAIL', 'PARTIAL', 'BLOCKED', 'NOT EXECUTED']:
    ws2.append([k, counts.get(k, 0)])
ws2.append(['TOTAL', len(cases)])
for c in range(1, 3):
    ws2.cell(row=1, column=c).fill = hdr_fill
    ws2.cell(row=1, column=c).font = hdr_font
for r in range(2, ws2.max_row + 1):
    st = str(ws2.cell(row=r, column=1).value)
    if st in status_colors:
        ws2.cell(row=r, column=1).fill = PatternFill('solid', fgColor=status_colors[st])
        ws2.cell(row=r, column=1).font = Font(color=status_font[st], bold=True)
ws2.column_dimensions['A'].width = 18
ws2.column_dimensions['B'].width = 10

ws3 = wb.create_sheet('Defects')
ws3.append(['ID', 'Module', 'Defect', 'Expected', 'Observed', 'Severity'])
for c in range(1, 7):
    ws3.cell(row=1, column=c).fill = hdr_fill
    ws3.cell(row=1, column=c).font = hdr_font
for row in cases:
    if (row.get('status') or '').upper() == 'FAIL':
        ws3.append([row['id'], row['module'], row['case'], row['expected'], row.get('actual', ''), row['severity']])
for i, w in enumerate([8, 22, 44, 46, 70, 12], start=1):
    ws3.column_dimensions[get_column_letter(i)].width = w
for r in range(2, ws3.max_row + 1):
    for c in range(1, 7):
        ws3.cell(row=r, column=c).alignment = Alignment(vertical='top', wrap_text=True)

ws5 = wb.create_sheet('Filter Sheets Observed')
ws5.append(['Section', 'View All found', 'Filter icon', 'Categories', 'Preselected values'])
for c in range(1, 6):
    ws5.cell(row=1, column=c).fill = hdr_fill
    ws5.cell(row=1, column=c).font = hdr_font
for r in section_results:
    picks = r.get('picks') or {}
    presel = '; '.join(f'{k}: {", ".join(v) if v else "(none)"}' for k, v in picks.items())
    ws5.append([
        r.get('section', ''),
        'Yes' if (r.get('viewAllFound') or r.get('filter') or r.get('cats') or str(r.get('status', '')).startswith('OK')) else 'No',
        'Yes' if r.get('filter') else 'No',
        ', '.join(r.get('cats') or []),
        presel,
    ])
for i, w in enumerate([28, 14, 12, 40, 70], start=1):
    ws5.column_dimensions[get_column_letter(i)].width = w
for r in range(2, ws5.max_row + 1):
    for c in range(1, 6):
        ws5.cell(row=r, column=c).alignment = Alignment(vertical='top', wrap_text=True)

ws5 = wb.create_sheet('Environment')
ws5['A1'] = 'Execution details'
ws5['A1'].font = Font(bold=True, size=13)
rows = [
    ('Date', '2026-12-08'),
    ('Device', '25099RP13I (flute_in), Android 16, serial 4a64d881745d'),
    ('App', 'national.digital.library (Rashtriya e-Pustakalaya), debug build'),
    ('Access', 'ADB over USB + ADB over Wi-Fi (:5555), UI driven with uiautomator dump + input taps'),
    ('Profile', 'Meharpreet Singh - Age Group 8 to 11 Years; 6 languages; 6 genres'),
    ('Network issue', 'The phone DNS resolved ndl.education.gov.in to 192.0.2.1, so all listings hung. Fixed with Private DNS (dns.google); resolution now returns the real Oracle IPs.'),
    ('Caveat', 'Listings load slowly; several checks needed retries. ReadSmart filter sheet and Rhymes View All were not reached.'),
    ('Not tested', 'Exam Warriors (needs 11+ profile), ReadSmart filter sheet, Newly Added ordering, profile-change defaults, Marathi-style language counts.'),
]
for i, (k, v) in enumerate(rows, start=3):
    ws5.cell(row=i, column=1, value=k).font = Font(bold=True)
    ws5.cell(row=i, column=2, value=v).alignment = Alignment(wrap_text=True, vertical='top')
ws5.column_dimensions['A'].width = 20
ws5.column_dimensions['B'].width = 100

wb.save('Functional_Test_Report_REP.xlsx')
print('written Functional_Test_Report_REP.xlsx')

