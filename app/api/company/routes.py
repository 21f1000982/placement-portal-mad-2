from flask import request, abort, jsonify
from flask_login import current_user
from app.api.company import company_bp
from app.utils import role_required
from app.models import CompanyProfile, User, StudentProfile, PlacementDrive, Application
from app.extensions import db, cache

@company_bp.route('/dashboard')
@role_required('company')
def dashboard():
    company = current_user.company
    data = {
        'id' : company.id,
        'name' : company.name,
        'hr_name' : company.hr_name,
        'hr_email' : company.hr_email,
        'website' : company.website,
        'description' : company.description,
        'approval_status' : company.approval_status,
        'total_drives' : len(company.drives),
        'drives' : [
            {
                'id' : drive.id,
                'job_title' : drive.job_title,
                'status' : drive.status,
                'applications' : len(drive.applications)
            } 
            for drive in company.drives
        ] if company.approval_status == 'approved' else []
    }
    return jsonify(data)

@company_bp.route('/profile', methods=['PUT'])
@role_required('company')
def edit_profile():
    company = current_user.company
    data = request.get_json()
    company.name = data.get('name', company.name)
    company.hr_name = data.get('hr_name', company.hr_name)
    company.hr_email = data.get('hr_email', company.hr_email)
    company.website = data.get('website', company.website)
    company.description = data.get('description', company.description)
    db.session.commit()
    return jsonify({'message': 'Profile updated successfully'}), 200

@company_bp.route('/drives')
@role_required('company')
def company_drives():
    company = current_user.company
    if company.approval_status != 'approved':
        abort(403)
    
    drives = company.drives
    data = []
    for drive in drives:
        data.append({
            'id' : drive.id,
            'job_title' : drive.job_title,
            'job_description' : drive.job_description,
            'el_cgpa' : drive.el_cgpa,
            'el_year' : drive.el_year,
            'el_branch' : drive.el_branch,
            'deadline' : drive.deadline,
            'status' : drive.status,
            'num_applications' : len(drive.applications)
        })
    
    return jsonify(data)

@company_bp.route('/drive', methods = ['POST'])
@role_required('company')
def create_drive():
    if current_user.company.approval_status != 'approved':
        abort(403)

    data = request.get_json()
    drive = PlacementDrive(
        company_id = current_user.company.id,
        job_title = data['job_title'],
        job_description = data['job_description'],
        el_cgpa = data['el_cgpa'],
        el_branch = data['el_branch'],
        el_year = data['el_year'],
        deadline = data['deadline']
    )
    db.session.add(drive)
    db.session.commit()

    cache.delete('admin_drives')
    cache.delete('admin_dashboard')

    return jsonify({'message' : 'Successfully created drive', "drive_id" : drive.id}), 201

@company_bp.route('/drive/<int:id>/applications')
@role_required('company')
def drive_applications(id):
    company = current_user.company
    if company.approval_status != 'approved':
        abort(403)
    
    drive = PlacementDrive.query.filter_by(id = id, company_id = company.id).first_or_404()

    data = []
    applications = drive.applications
    for app in applications:
        data.append({
            'id' : app.id,
            'status' : app.status,
            'student_name' : app.student.name,
            'student_cgpa' : app.student.cgpa,
            'student_year' : app.student.year,
            'student_branch' : app.student.branch,
            'student_resume' : app.student.resume_path
        })
    
    return jsonify(data)

@company_bp.route('/application/<int:id>/<string:status>', methods = ['PUT'])
@role_required('company')
def application_status(id, status):
    company = current_user.company
    if company.approval_status != 'approved':
        abort(403)
    
    if status not in ['shortlisted', 'rejected', 'selected']:
        abort(400)
    
    app = (
        Application.query.join(PlacementDrive).filter(
            Application.id == id,
            PlacementDrive.company_id == company.id
        )
    ).first_or_404()

    if app.status == status :
        abort(400)

    app.status = status
    db.session.commit()

    cache.delete('admin_all_applications')

    
    return jsonify({'message' : f'Status changed to {status}'}), 200

@company_bp.route('/drive/<int:id>', methods=['PUT'])
@role_required('company')
def edit_drive(id):
    company = current_user.company
    if company.approval_status != 'approved':
        abort(403)

    drive = PlacementDrive.query.filter_by(id=id, company_id=company.id).first_or_404()

    if drive.status in ['approved', 'closed']:
        abort(403)

    data = request.get_json()
    drive.job_title = data.get('job_title' ,drive.job_title)
    drive.job_description = data.get('job_description', drive.job_description)
    drive.el_cgpa = data.get('el_cgpa' ,drive.el_cgpa)
    drive.el_year = data.get('el_year', drive.el_year)
    drive.el_branch = data.get('el_branch' ,drive.el_branch)
    drive.deadline = data.get('deadline' ,drive.deadline)
    drive.status = 'pending'

    db.session.commit()
    cache.delete('admin_drives')

    return jsonify({'message': 'Drive updated and resubmitted for approval'}), 200
