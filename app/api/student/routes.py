from app.api.student import student_bp
from app.utils import role_required
from app.extensions import db, cache
from flask_login import current_user
from flask import abort, request, jsonify, send_file
from app.models import StudentProfile, CompanyProfile, Application, PlacementDrive
from datetime import datetime
from app.tasks import export_applications_csv
from celery.result import AsyncResult
from sqlalchemy import or_

@student_bp.route('/dashboard')
@role_required('student')
def dashboard():
    student = current_user.student
    data = {
        'id' : student.id,
        'name' : student.name,
        'email' : student.user.email,
        'branch' : student.branch,
        'year' : student.year,
        'cgpa' : student.cgpa,
        'resume_path' : student.resume_path,
        'stats' : {
            'total_applications' : len(student.applications),
            'shortlisted' : len([a for a in student.applications if a.status == 'shortlisted']),
            'selected' : len([a for a in student.applications if a.status == 'selected']),
            'rejected' : len([a for a in student.applications if a.status == 'rejected'])
        },
        'applications' : [
            {
                'id' : app.id,
                'drive_id' : app.drive.id,
                'company_name' : app.drive.company.name,
                'job_title' : app.drive.job_title,
                'applied_at' : app.applied_at,
                'status' : app.status

            } for app in student.applications
        ]
    }
    return jsonify(data)

@student_bp.route('/profile', methods=['PUT'])
@role_required('student')
def edit_profile():
    student = current_user.student
    data = request.get_json()
    
    student.name = data.get('name', student.name)
    student.branch = data.get('branch', student.branch)
    student.year = data.get('year', student.year)
    student.cgpa = data.get('cgpa', student.cgpa)
    student.resume_path = data.get('resume_path', student.resume_path)
    
    db.session.commit()
    cache.delete('admin_students')
    
    return jsonify({'message': 'Profile updated successfully'}), 200

@student_bp.route('/drives')
@role_required('student')
def drives():
    student = current_user.student
    eligible_drives = PlacementDrive.query.filter(
        PlacementDrive.status == 'approved',
        PlacementDrive.el_cgpa <= student.cgpa,
        PlacementDrive.el_branch.ilike(f"%{student.branch}%"),
        PlacementDrive.el_year == student.year,
        PlacementDrive.deadline >= datetime.utcnow()
        
    )
    data = []
    for drive in eligible_drives :
        data.append({
            'id' : drive.id,
            'company_name' : drive.company.name,
            'job_title' : drive.job_title,
            'job_description' : drive.job_description,
            'el_cgpa' : drive.el_cgpa,
            'el_year' : drive.el_year,
            'el_branch' : drive.el_branch,
            'deadline' : drive.deadline,
        })
    return jsonify(data)

@student_bp.route('/search/drives')
@role_required('student')
def search_drives():
    query = request.args.get('q')
    student = current_user.student

    if not query:
        return jsonify([]), 200

    drives = PlacementDrive.query.filter(
        PlacementDrive.status == 'approved',
        PlacementDrive.el_cgpa <= student.cgpa,
        PlacementDrive.el_branch.ilike(f'%{student.branch}%'),
        PlacementDrive.el_year == student.year,
        PlacementDrive.deadline >= datetime.utcnow(),
        or_(
            PlacementDrive.job_title.ilike(f'%{query}%'),
            PlacementDrive.job_description.ilike(f'%{query}%')
        )
    ).all()

    return jsonify([{
        'id': d.id,
        'company_name': d.company.name,
        'job_title': d.job_title,
        'job_description': d.job_description,
        'el_cgpa': d.el_cgpa,
        'el_year': d.el_year,
        'el_branch': d.el_branch,
        'deadline': d.deadline,
    } for d in drives])

@student_bp.route('/apply/<int:id>', methods = ['POST'])
@role_required('student')
def apply(id):
    student = current_user.student
    drive = PlacementDrive.query.get_or_404(id)

    if drive.status != 'approved':
        abort(403)
    
    if drive.el_cgpa > student.cgpa or drive.el_year != student.year:
        abort(403)
    
    if student.branch not in drive.el_branch.split(','):
        abort(403)
    
    app = Application(
        student_id = student.id,
        drive_id = id,
    )
    db.session.add(app)
    db.session.commit()

    cache.delete('admin_all_applications')

    return jsonify({'message' : f'Application created successfully', 'application_id' : app.id}), 201

@student_bp.route('/export-applications', methods = ['POST'])
@role_required('student')
def export_applications():
    task = export_applications_csv.delay(current_user.student.id)
    return jsonify({
        'message' : 'Export started',
        'task_id' : task.id
    }), 202

@student_bp.route('/export-status/<string:task_id>')
@role_required('student')
def export_status(task_id):
    result = AsyncResult(task_id)

    return jsonify({'state' : result.state, 'result' : result.result})

@student_bp.route('/download-export/<string:filename>')
@role_required('student')
def download_export(filename):
    return send_file(f'../exports/{filename}', as_attachment = True)
