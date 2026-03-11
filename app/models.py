from app.extensions import db, login_manager
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key = True)
    email = db.Column(db.String(120), nullable = False, unique = True, index = True)
    password_hash = db.Column(db.String(120), nullable = False)
    role = db.Column(db.String(30), nullable = False)
    is_active = db.Column(db.Boolean, default = True)
    is_blacklisted = db.Column(db.Boolean, default = False)
    created_at = db.Column(db.DateTime, default = datetime.utcnow)

    #relationships
    company = db.relationship('CompanyProfile', backref = 'user', uselist = False)
    student = db.relationship('StudentProfile', backref = 'user', uselist = False)

    def __repr__(self):
        return f'<User : {self.email}'
    
    def set_password(self, password):
        password_hash = generate_password_hash(password)
        self.password_hash = password_hash
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
class CompanyProfile(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique = True)
    name = db.Column(db.String(120), nullable = False)
    hr_name = db.Column(db.String(60), nullable = False)
    hr_email = db.Column(db.String(120), nullable = False)
    website = db.Column(db.String(120))
    description = db.Column(db.String(300))
    created_at = db.Column(db.DateTime, default = datetime.utcnow)

    #pending/approved/rejected
    approval_status = db.Column(db.String(30), default = 'pending')

    #relationships
    drives = db.relationship('PlacementDrive', backref = 'company')

class StudentProfile(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique = True)
    name = db.Column(db.String(120), nullable = False)
    branch = db.Column(db.String(60), nullable = False)
    year = db.Column(db.Integer, nullable = False)
    cgpa = db.Column(db.Float)
    resume_path = db.Column(db.String(240))
    created_at = db.Column(db.DateTime, default = datetime.utcnow)

    #relationships
    applications = db.relationship('Application', backref = 'student')

class PlacementDrive(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    company_id = db.Column(db.Integer, db.ForeignKey('company_profile.id'))
    job_title = db.Column(db.String(60), nullable = False)
    job_description = db.Column(db.String(300), nullable = False)
    el_cgpa = db.Column(db.Float)
    el_year = db.Column(db.Integer)
    el_branch = db.Column(db.String(120))
    deadline = db.Column(db.DateTime, nullable= False)
    
    #pending/approved/closed
    status = db.Column(db.String(60), default = 'pending')
    created_at = db.Column(db.DateTime, default = datetime.utcnow) 

    #relationships
    applications = db.relationship('Application', backref = 'drive')

class Application(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    student_id = db.Column(db.Integer, db.ForeignKey('student_profile.id'), nullable = False)
    drive_id = db.Column(db.Integer, db.ForeignKey('placement_drive.id'), nullable = False)
    applied_at = db.Column(db.DateTime, default = datetime.utcnow)
    
    # applied/shortlisted/selected/rejected
    status = db.Column(db.String(60), default = 'applied')

    __table_args__= (
        db.UniqueConstraint('drive_id', 'student_id', name = 'unique_student_drive'),
    )

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))