import json

file_path = r'd:\system_design\newtry\topics-content.json'

# 1. json.load natively resolves duplicate keys by keeping the last occurrence.
# Since the new .mmd values were added after the .gif ones, the parser 
# automatically drops all the .gif duplicate lines.
with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# 2. Remove the unused 'gifScript' and 'gifFolder' configurations
for topic in data.get('topics', {}).get('value', []):
    topic.pop('gifScript', None)
    topic.pop('gifFolder', None)

# 3. Save the clean JSON back to the file
with open(file_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print("Successfully removed all .gif references and cleaned up duplicate keys!")