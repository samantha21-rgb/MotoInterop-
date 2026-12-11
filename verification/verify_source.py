"""Offline structural checks that do not require Django/npm dependencies."""
from pathlib import Path
import ast
import sys
ROOT = Path(__file__).resolve().parents[1]
errors=[]
for path in (ROOT/'backend').rglob('*.py'):
    try: ast.parse(path.read_text(encoding='utf-8'), filename=str(path))
    except SyntaxError as exc: errors.append(f'{path.relative_to(ROOT)}:{exc.lineno}: {exc.msg}')
required=[
 'backend/api/models.py','backend/api/views.py','backend/api/views_extra.py',
 'backend/api/compatibility.py','backend/api/catalogue_schema.py','backend/api/urls.py',
 'frontend/src/App.jsx','frontend/src/styles.css','backend/api/migrations/0001_initial.py','backend/api/tests/test_workspace_and_data.py','scripts/setup_windows.ps1',
 'docs/ENGINEERING_INTELLIGENCE.md','data/sources/DATA_SOURCE_REGISTER.csv'
]
for item in required:
    if not (ROOT/item).is_file(): errors.append(f'Missing required file: {item}')
if errors:
    print('\n'.join(errors)); sys.exit(1)
print('PASS: Python source syntax parsed; required project files present.')
print('NOT CHECKED: Django runtime/API tests and Vite JSX production build require installed dependencies.')
