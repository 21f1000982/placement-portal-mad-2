"""
Seed script - creates all tables and populates with sample data.
Run from project root:
    python seed.py
"""

from app import create_app
from app.extensions import db
from app.models import User, CompanyProfile, StudentProfile, PlacementDrive, Application
from datetime import datetime, timedelta

app = create_app()

def seed():
    with app.app_context():

        # ── Create tables ────────────────────────────────────────────────────
        db.create_all()
        print("Tables created.")

        # ── Skip if already seeded ───────────────────────────────────────────
        if User.query.first():
            print("Database already has data. Skipping seed.")
            return

        # ── Admin ────────────────────────────────────────────────────────────
        admin = User(email='admin@admin.com', role='admin')
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.flush()
        print("Created admin: admin@admin.com / admin123")

        # ── Companies ────────────────────────────────────────────────────────
        companies_data = [
            {
                'email': 'google@company.com',
                'password': 'password123',
                'name': 'Google',
                'hr_name': 'Sarah Connor',
                'hr_email': 'hr@google.com',
                'website': 'https://google.com',
                'description': 'Search engine and cloud computing company.',
                'approval_status': 'approved'
            },
            {
                'email': 'microsoft@company.com',
                'password': 'password123',
                'name': 'Microsoft',
                'hr_name': 'John Smith',
                'hr_email': 'hr@microsoft.com',
                'website': 'https://microsoft.com',
                'description': 'Software and cloud services company.',
                'approval_status': 'approved'
            },
            {
                'email': 'startup@company.com',
                'password': 'password123',
                'name': 'TechStartup Inc',
                'hr_name': 'Alice Brown',
                'hr_email': 'hr@techstartup.com',
                'website': 'https://techstartup.com',
                'description': 'Fast-growing AI startup.',
                'approval_status': 'pending'
            },
        ]

        company_profiles = []
        for c in companies_data:
            user = User(email=c['email'], role='company')
            user.set_password(c['password'])
            db.session.add(user)
            db.session.flush()

            profile = CompanyProfile(
                user_id=user.id,
                name=c['name'],
                hr_name=c['hr_name'],
                hr_email=c['hr_email'],
                website=c['website'],
                description=c['description'],
                approval_status=c['approval_status']
            )
            db.session.add(profile)
            db.session.flush()
            company_profiles.append(profile)
            print(f"Created company: {c['email']} / {c['password']}")

        # ── Students ─────────────────────────────────────────────────────────
        students_data = [
            { 'email': 'alice@student.com',   'name': 'Alice Johnson',  'branch': 'CSE', 'year': 4, 'cgpa': 8.9 },
            { 'email': 'bob@student.com',     'name': 'Bob Williams',   'branch': 'CSE', 'year': 4, 'cgpa': 7.5 },
            { 'email': 'charlie@student.com', 'name': 'Charlie Davis',  'branch': 'ECE', 'year': 4, 'cgpa': 8.2 },
            { 'email': 'diana@student.com',   'name': 'Diana Martinez', 'branch': 'CSE', 'year': 3, 'cgpa': 9.1 },
            { 'email': 'evan@student.com',    'name': 'Evan Thompson',  'branch': 'ME',  'year': 4, 'cgpa': 6.8 },
        ]

        student_profiles = []
        for s in students_data:
            user = User(email=s['email'], role='student')
            user.set_password('password123')
            db.session.add(user)
            db.session.flush()

            profile = StudentProfile(
                user_id=user.id,
                name=s['name'],
                branch=s['branch'],
                year=s['year'],
                cgpa=s['cgpa']
            )
            db.session.add(profile)
            db.session.flush()
            student_profiles.append(profile)
            print(f"Created student: {s['email']} / password123")

        # ── Placement Drives ─────────────────────────────────────────────────
        # Google drives (approved)
        google = company_profiles[0]
        microsoft = company_profiles[1]

        drives_data = [
            {
                'company': google,
                'job_title': 'Software Engineer',
                'job_description': 'Work on large-scale distributed systems and backend infrastructure.',
                'el_cgpa': 7.0,
                'el_year': 4,
                'el_branch': 'CSE,ECE',
                'deadline': datetime.utcnow() + timedelta(days=15),
                'status': 'approved'
            },
            {
                'company': google,
                'job_title': 'Data Analyst',
                'job_description': 'Analyse product metrics and build dashboards to drive decisions.',
                'el_cgpa': 7.5,
                'el_year': 4,
                'el_branch': 'CSE',
                'deadline': datetime.utcnow() + timedelta(days=10),
                'status': 'approved'
            },
            {
                'company': microsoft,
                'job_title': 'Cloud Engineer',
                'job_description': 'Build and maintain Azure cloud infrastructure and services.',
                'el_cgpa': 7.0,
                'el_year': 4,
                'el_branch': 'CSE,ECE',
                'deadline': datetime.utcnow() + timedelta(days=20),
                'status': 'approved'
            },
            {
                'company': microsoft,
                'job_title': 'Product Manager Intern',
                'job_description': 'Work with engineering and design teams to ship great products.',
                'el_cgpa': 8.0,
                'el_year': 3,
                'el_branch': 'CSE',
                'deadline': datetime.utcnow() + timedelta(days=7),
                'status': 'pending'
            },
        ]

        drive_profiles = []
        for d in drives_data:
            drive = PlacementDrive(
                company_id=d['company'].id,
                job_title=d['job_title'],
                job_description=d['job_description'],
                el_cgpa=d['el_cgpa'],
                el_year=d['el_year'],
                el_branch=d['el_branch'],
                deadline=d['deadline'],
                status=d['status']
            )
            db.session.add(drive)
            db.session.flush()
            drive_profiles.append(drive)
            print(f"Created drive: {d['job_title']} at {d['company'].name} [{d['status']}]")

        # ── Applications ─────────────────────────────────────────────────────
        # alice (CSE, yr4, 8.9) applies to SWE and Cloud Engineer
        # bob   (CSE, yr4, 7.5) applies to SWE
        # charlie (ECE, yr4, 8.2) applies to Cloud Engineer

        applications_data = [
            { 'student': student_profiles[0], 'drive': drive_profiles[0], 'status': 'shortlisted' },  # alice -> SWE Google
            { 'student': student_profiles[0], 'drive': drive_profiles[2], 'status': 'applied' },      # alice -> Cloud MS
            { 'student': student_profiles[1], 'drive': drive_profiles[0], 'status': 'applied' },      # bob   -> SWE Google
            { 'student': student_profiles[2], 'drive': drive_profiles[2], 'status': 'selected' },     # charlie -> Cloud MS
        ]

        for a in applications_data:
            application = Application(
                student_id=a['student'].id,
                drive_id=a['drive'].id,
                status=a['status']
            )
            db.session.add(application)
            print(f"Created application: {a['student'].name} -> {a['drive'].job_title} [{a['status']}]")

        db.session.commit()
        print("\nSeed complete!")
        print("\n── Login credentials ──────────────────────")
        print("Admin:      admin@admin.com       / admin123")
        print("Company 1:  google@company.com    / password123  [approved]")
        print("Company 2:  microsoft@company.com / password123  [approved]")
        print("Company 3:  startup@company.com   / password123  [pending]")
        print("Student 1:  alice@student.com     / password123")
        print("Student 2:  bob@student.com       / password123")
        print("Student 3:  charlie@student.com   / password123")
        print("Student 4:  diana@student.com     / password123")
        print("Student 5:  evan@student.com      / password123")

if __name__ == '__main__':
    seed()