import os

file_path = r'c:\Users\patel\OneDrive\Desktop\internship\mess_management\core\views.py'

def fix_file():
    print(f"Fixing {file_path}...")
    with open(file_path, 'rb') as f:
        content = f.read()
    
    # The valid content ends with the AdminHeadcountStatsView
    # distinctive string: "total_students": total_students
    # followed by })
    
    marker = b'"total_students": total_students'
    pos = content.rfind(marker)
    if pos == -1:
        print("Could not find marker!")
        return

    # Find the specific closing braces after the marker
    # We expect:
    #             "total_students": total_students
    #         })
    
    # Search for }) after marker
    end_brace_pos = content.find(b'})', pos)
    if end_brace_pos == -1:
         print("Could not find closing brace!")
         return
         
    # Cut off everything after the closing brace (plus newline)
    clean_content = content[:end_brace_pos+2] + b'\n'
    
    # New code to append
    new_code = """
class AdminMealHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)

        attendance_data = Attendance.objects.filter(status='Present').values('date', 'meal_type').annotate(count=Count('id'))
        
        history_map = {}
        
        for record in attendance_data:
            d = record['date'].isoformat()
            meal = record['meal_type']
            count = record['count']
            
            if d not in history_map:
                history_map[d] = {
                    'date': d,
                    'Breakfast': 0,
                    'Lunch': 0,
                    'Dinner': 0,
                    'Total': 0
                }
            
            history_map[d][meal] = count
            history_map[d]['Total'] += count
            
        sorted_history = sorted(history_map.values(), key=lambda x: x['date'], reverse=True)
        
        return Response(sorted_history)
"""
    
    with open(file_path, 'wb') as f:
        f.write(clean_content)
        f.write(new_code.encode('utf-8'))
        
    print("File fixed successfully!")

if __name__ == '__main__':
    fix_file()
