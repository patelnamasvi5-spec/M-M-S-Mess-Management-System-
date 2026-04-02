import re

file_path = 'c:/Users/patel/OneDrive/Desktop/internship/mess_management/frontend/src/components/AdminStudents.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace(\"'rgba(255,255,255,0.05)'\", \"'var(--bg-input)'\")
text = text.replace(\"'rgba(255,255,255,0.1)'\", \"'var(--border-color)'\")
text = text.replace(\"'#1e293b'\", \"'var(--bg-input)'\")
text = text.replace(\"'rgba(255,255,255,0.03)'\", \"'var(--bg-card-hover)'\")
text = text.replace(\"borderBottom: '1px solid rgba(255,255,255,0.05)'\", \"borderBottom: '1px solid var(--border-color)'\")
text = text.replace(\"colorScheme: 'dark'\", \"\")
text = text.replace(\"border: \1px solid \\\", \"border: \1px solid \\\")

# Remove option backgrounds completely so browser styles them natively
text = re.sub(r\" style=\{\{ background: 'var\(--bg-input\)' \}\}\", \"\", text)
text = re.sub(r\" style=\{\{ background: '#1e293b' \}\}\", \"\", text)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(text)
