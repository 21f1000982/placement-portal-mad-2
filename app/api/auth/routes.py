from flask import request, jsonify
from flask_login import current_user, login_user, logout_user, login_required
from app.api.auth import auth_bp
from app.extensions import db
from app.models import User, StudentProfile, CompanyProfile

@auth_bp.route('/register/student', methods = ['POST'])
def register_student():
    data = request.get_json()

    if User.query.filter_by(email = data['email']).first():
        return jsonify({'error' : 'Email already exists'}), 409
    
    user = User(email = data['email'], role = 'student')
    user.set_password(data['password'])
    db.session.add(user)
    db.session.flush()

    profile = StudentProfile(
        user_id = user.id,
        name = data['name'],
        branch = data['branch'],
        year = data['year'],
        cgpa = data['cgpa'],
    )
    db.session.add(profile)
    db.session.commit()

    return jsonify({'message' : 'Student registered successfully'}), 201

@auth_bp.route('/register/company', methods = ['POST'])
def register_company():
    data = request.get_json()

    if User.query.filter_by(email = data['email']).first():
        return jsonify({'error' : 'Email already exists'}), 409
    
    user = User(email = data['email'], role = 'company')
    user.set_password(data['password'])   # <-- this line was missing

    db.session.add(user)
    db.session.flush()

    profile = CompanyProfile(
        user_id = user.id,
        name = data['name'],
        hr_name = data['hr_name'],
        hr_email = data['hr_email'],
        website = data['website'],
        description = data['description']
    )

    db.session.add(profile)
    db.session.commit()

    return jsonify({'message' : 'Company registered successfully.'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()

    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    if not user.is_active or user.is_blacklisted:
        return jsonify({'error': 'Account is inactive or blacklisted'}), 403

    login_user(user)

    approved = None
    if user.role == 'company' and user.company:
        approved = user.company.approval_status == 'approved'

    return jsonify({
        'message': 'Logged in',
        'role': user.role,
        'email': user.email,
        'approved': approved
    }), 200

@auth_bp.route('/logout', methods = ['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message' : 'Logged out'}), 200

@auth_bp.route('/me')
@login_required
def me():
    approved = None
    if current_user.role == 'company':
        approved = current_user.company.approval_status == 'approved'
    return jsonify({
        'id':current_user.id,
        'email':current_user.email,
        'role' :current_user.role,
        'is_active' : current_user.is_active,
        'blacklisted' : current_user.is_blacklisted,
        'approved' : approved
    }), 200