from celery import shared_task
import csv
import os
from app.extensions import db
from app.models import *
from datetime import datetime, timedelta
from app.utils import send_email
from collections import defaultdict

@shared_task
def export_applications_csv(student_id):
    student = StudentProfile.query.get(student_id)

    if not student :
        return None
    
    data = []
    os.makedirs('exports', exist_ok = True)
    file_path = f'exports/student_{student_id}_applications.csv'
    
    for app in student.applications:
        data.append({
            'id' : student.id,
            'company_name' : app.drive.company.name,
            'job_title' : app.drive.job_title,
            'application_status' : app.status,
            'applied_on' : app.applied_at
        })
    fieldnames = ['id','company_name','job_title','application_status','applied_on']
    with open(file_path, 'w', newline = '') as output_file:
        writer = csv.DictWriter(output_file, fieldnames = fieldnames)
        writer.writeheader()
        writer.writerows(data)

    return file_path

@shared_task
def send_daily_reminders():
    deadline_date = datetime.utcnow() + timedelta(days = 2)

    drives = PlacementDrive.query.filter(
        PlacementDrive.status == 'approved',
        PlacementDrive.deadline <= deadline_date
    ).all()

    data = defaultdict(list)

    for drive in drives:
        el_students = StudentProfile.query.filter(
            StudentProfile.branch.ilike(f'%{drive.el_branch}%'),
            StudentProfile.cgpa >= drive.el_cgpa,
            StudentProfile.year == drive.el_year
        ).all()

        for student in el_students:
            data[student.user.email].append(drive)

    for student, drives in data.items():

        body = "Upcoming placement deadlines:\n\n"

        for drive in drives:
            body += f"{drive.job_title} - deadline {drive.deadline}\n"

        send_email(
            "Placement Deadline Reminder",
            [student],
            body
        )

@shared_task
def send_monthly_report():
    
    present = datetime.utcnow()
    prev_month_end = datetime(present.year, present.month, 1) - timedelta(seconds = 1)
    prev_month_start = datetime(prev_month_end.year, prev_month_end.month, 1)

    drives_created = PlacementDrive.query.filter(
        PlacementDrive.created_at >= prev_month_start,
        PlacementDrive.created_at < prev_month_end
    ).count()
    
    applications_created = Application.query.filter(
        Application.applied_at < prev_month_end,
        Application.applied_at >= prev_month_start
    ).count()

    students_selected = Application.query.filter(
        Application.status == 'selected',
        Application.applied_at < prev_month_end,
        Application.applied_at >= prev_month_start
    ).count()

    subject = f'Monthly report for {prev_month_end.month}-{prev_month_end.year}'
    
    body = f'''
        Monthly placement report \n\n
        1. Number of Placement Drives created : {drives_created}\n
        2. Number of Applications recieved : {applications_created}\n
        3. Number of Students Selected : {students_selected}
    '''

    send_email(subject, ['admin@admin.com'], body)




    
    
    

