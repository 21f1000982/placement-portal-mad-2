from flask import request, jsonify, abort
from app.api.admin import admin_bp
from app.models import User, CompanyProfile, StudentProfile, PlacementDrive, Application
from app.utils import role_required
from app.extensions import db, cache
from sqlalchemy import or_, func

@admin_bp.route('/dashboard')
@role_required('admin')
@cache.cached(timeout=120, key_prefix='admin_dashboard')
def dashboard():
    data = {
        'total_students' : StudentProfile.query.count(),
        'total_companies' : CompanyProfile.query.count(),
        'total_drives' : PlacementDrive.query.count()
    }
    return jsonify(data)

@admin_bp.route('/companies')
@role_required('admin')
@cache.cached(timeout=120, key_prefix='admin_companies')
def companies():
    companies = CompanyProfile.query.all()
    data = []
    for company in companies :
        data.append({
            'id' : company.id,
            'name' : company.name,
            'hr_name' : company.hr_name,
            'hr_email' : company.hr_email,
            'approval_status' : company.approval_status,
            'is_blacklisted' : company.user.is_blacklisted,
            'is_active' : company.user.is_active
        })
    return jsonify(data)

@admin_bp.route('/company/<int:id>/<string:status>', methods=['PUT'])
@role_required('admin')
def company_status(id, status):

    if status not in ['approved', 'rejected', 'pending']:
        abort(400)

    company = CompanyProfile.query.get_or_404(id)

    if company.approval_status == status:
        abort(403)

    company.approval_status = status
    db.session.commit()

    cache.delete('admin_companies')
    cache.delete('admin_dashboard')

    return jsonify({"message": f"Company {status} successfully"}), 200

@admin_bp.route('/company/<int:id>/blacklist', methods=['PUT'])
@role_required('admin')
def company_blacklist(id):
    company = CompanyProfile.query.get_or_404(id)
    user = company.user

    user.is_blacklisted = not user.is_blacklisted

    if user.is_blacklisted:

        for drive in company.drives:
            if drive.status != 'closed':
                drive.status = 'closed'
                for app in drive.applications:
                    if app.status in ('applied', 'shortlisted'):
                        app.status = 'rejected'
        message = 'Company blacklisted and all active drives closed'
    else:
        # Reinstatement — restore login access only, drives stay closed
        message = 'Company blacklist removed. Drives remain closed and must be re-approved individually'

    db.session.commit()
    
    cache.delete('admin_companies')
    cache.delete('admin_drives')
    cache.delete('admin_all_applications')

    return jsonify({
        'message': message,
        'is_blacklisted': user.is_blacklisted
    }), 200

@admin_bp.route('/company/<int:id>/deactivate', methods=['PUT'])
@role_required('admin')
def company_deactivate(id):
    company = CompanyProfile.query.get_or_404(id)
    user = company.user

    # Toggle
    user.is_active = not user.is_active

    if not user.is_active:
        # Deactivating — close drives and reject open applications
        for drive in company.drives:
            if drive.status != 'closed':
                drive.status = 'closed'
                for app in drive.applications:
                    if app.status in ('applied', 'shortlisted'):
                        app.status = 'rejected'
        message = 'Company deactivated and all active drives closed'
    else:
        # Reactivating — restore login access only
        message = 'Company reactivated. Drives remain closed and must be re-approved individually'

    db.session.commit()
    cache.delete('admin_companies')
    cache.delete('admin_drives')
    cache.delete('admin_all_applications')

    return jsonify({
        'message': message,
        'is_active': user.is_active
    }), 200


@admin_bp.route('/drives')
@role_required('admin')
@cache.cached(timeout=120, key_prefix='admin_drives')
def drives():
    drives = PlacementDrive.query.all()
    data = []
    for drive in drives:
        data.append({
            'id' : drive.id,
            'company_name' : drive.company.name,
            'job_title' : drive.job_title,
            'job_description' : drive.job_description,
            'el_cgpa' : drive.el_cgpa,
            'el_year' : drive.el_year,
            'el_branch' : drive.el_branch,
            'deadline' : drive.deadline,
            'status' : drive.status
        })
    return jsonify(data)

@admin_bp.route('/drive/<int:id>/<string:status>', methods = ['PUT'])
@role_required('admin')
def drive_status(id, status):
    if status not in ['approved', 'rejected']:
        abort(400)
    
    drive = PlacementDrive.query.get_or_404(id)

    if drive.status != 'pending' :
        abort(403)
    
    drive.status = status
    db.session.commit()

    cache.delete('admin_drives')
    cache.delete('admin_dashboard')

    return jsonify({'message' : f"Drive {status} successfully"}), 200

@admin_bp.route('/students')
@role_required('admin')
@cache.cached(timeout=120, key_prefix='admin_students')
def students():
    students = StudentProfile.query.all()
    data = []
    for student in students:
        data.append({
            'id' : student.id,
            'name' : student.name,
            'branch' : student.branch,
            'year' : student.year,
            'cgpa' : student.cgpa,
            'resume_path' : student.resume_path,
            'is_blacklisted' : student.user.is_blacklisted,
            'is_active' : student.user.is_active

        })
    return jsonify(data)

@admin_bp.route('/student/<int:id>/blacklist', methods = ['PUT'])
@role_required('admin')
def student_blacklist(id):
    student = StudentProfile.query.get_or_404(id)
    if student.user.is_blacklisted :
        student.user.is_blacklisted = False
    else :
        student.user.is_blacklisted = True
    
    cache.delete('admin_students')

    return jsonify({'message' : f"Successfully blacklisted student"}), 200

@admin_bp.route('/student/<int:id>/deactivate', methods = ["PUT"])
@role_required('admin')
def student_deactivate(id):
    student = StudentProfile.query.get_or_404(id)
    if student.user.is_active:
        student.user.is_active = False
    else :
        student.user.is_active = True
    cache.delete('admin_students')

    return jsonify({'message' : f'Successfully deactivated student'}), 200

@admin_bp.route('/applications')
@role_required('admin')
@cache.cached(timeout=60, key_prefix='admin_all_applications')
def all_applications():
    applications = (
        Application.query
        .join(PlacementDrive)
        .join(CompanyProfile, PlacementDrive.company_id == CompanyProfile.id)
        .order_by(Application.applied_at.desc())
        .all()
    )
    data = [{
        'id': app.id,
        'student_name': app.student.name,
        'student_id': app.student.id,
        'company_name': app.drive.company.name,
        'job_title': app.drive.job_title,
        'applied_at': app.applied_at,
        'status': app.status
    } for app in applications]

    return jsonify(data)

@admin_bp.route('/student/<int:id>/applications')
@role_required('admin')
def student_applications(id):
    student = StudentProfile.query.get_or_404(id)
    data = {
        'student': {
            'id': student.id,
            'name': student.name,
            'branch': student.branch,
            'year': student.year,
            'cgpa': student.cgpa,
        },
        'applications': [{
            'id': app.id,
            'company_name': app.drive.company.name,
            'job_title': app.drive.job_title,
            'applied_at': app.applied_at,
            'status': app.status
        } for app in student.applications]
    }
    return jsonify(data)
    
@admin_bp.route('/search/students')
@role_required('admin')
def search_students():
    query = request.args.get('q')

    if not query:
        return jsonify([]), 200
    results = StudentProfile.query.filter(
        or_(
            StudentProfile.name.ilike(f'%{query}%'),
            StudentProfile.branch.ilike(f'%{query}%')
        )
    ).all()
    
    data = []
    for student in results :
        data.append({
            'id' : student.id,
            'name' : student.name,
            'branch' : student.branch,
            'year' : student.year,
            'cgpa' : student.cgpa,
            'resume_path' : student.resume_path,
            'is_blacklisted' : student.user.is_blacklisted,
            'is_active' : student.user.is_active
        })
    return jsonify(data)

@admin_bp.route('/search/companies')
@role_required('admin')
def search_companies():
    query = request.args.get('q')
    if not query :
        return jsonify([]), 200
    results = CompanyProfile.query.filter(
        or_(
            CompanyProfile.name.ilike(f'%{query}%'),
            CompanyProfile.hr_name.ilike(f'%{query}%'),
            CompanyProfile.hr_email.ilike(f'%{query}%')
        )
    ).all()

    data = []
    for company in results :
        data.append({
            'id' : company.id,
            'name' : company.name,
            'hr_name' : company.hr_name,
            'hr_email' : company.hr_email,
            'approval_status' : company.approval_status,
            'is_blacklisted' : company.user.is_blacklisted,
            'is_active' : company.user.is_active
        })
    return jsonify(data)

@admin_bp.route('/search/drives')
@role_required('admin')
def search_drives():
    query = request.args.get('q')
    if not query:
        return jsonify([]), 200
    results = PlacementDrive.query.join(CompanyProfile).filter(
        or_(
            PlacementDrive.job_title.ilike(f'%{query}%'),
            CompanyProfile.name.ilike(f'%{query}%')
        )
    ).all()

    data = []
    for drive in results:
        data.append({
            'id': drive.id,
            'company_name': drive.company.name,
            'job_title': drive.job_title,
            'job_description': drive.job_description,
            'el_cgpa': drive.el_cgpa,
            'el_year': drive.el_year,
            'el_branch': drive.el_branch,
            'deadline': drive.deadline,
            'status': drive.status
        })
    return jsonify(data)

@admin_bp.route('/stats/charts')
@role_required('admin')
@cache.cached(timeout=300, key_prefix='admin_chart_stats')
def chart_stats():

    top_companies = (
        db.session.query(CompanyProfile.name, func.count(Application.id).label('count'))
        .join(PlacementDrive, PlacementDrive.company_id == CompanyProfile.id)
        .join(Application, Application.drive_id == PlacementDrive.id)
        .group_by(CompanyProfile.id)
        .order_by(func.count(Application.id).desc())
        .limit(5)
        .all()
    )

    status_counts = (
        db.session.query(Application.status, func.count(Application.id).label('count'))
        .group_by(Application.status)
        .all()
    )

    return jsonify({
        'top_companies': [{'name': r.name, 'count': r.count} for r in top_companies],
        'status_distribution': [{'status': r.status, 'count': r.count} for r in status_counts]
    })


    
    

