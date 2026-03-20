import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  // ✅ Test 1 - Service should be created
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ✅ Test 2 - Should save token in localStorage
  it('should save token in localStorage', () => {
    service.saveToken('test_token_123');
    expect(localStorage.getItem('token')).toBe('test_token_123');
  });

  // ✅ Test 3 - Should get token from localStorage
  it('should get token from localStorage', () => {
    localStorage.setItem('token', 'test_token_123');
    expect(service.getToken()).toBe('test_token_123');
  });

  // ✅ Test 4 - Should save user in localStorage
  it('should save user in localStorage', () => {
    const user = { id: 1, name: 'Shivank', email: 'shivank@gmail.com', role: 'user' };
    service.saveUser(user);
    expect(JSON.parse(localStorage.getItem('user') || '{}')).toEqual(user);
  });

  // ✅ Test 5 - Should get user from localStorage
  it('should get user from localStorage', () => {
    const user = { id: 1, name: 'Shivank', email: 'shivank@gmail.com', role: 'user' };
    localStorage.setItem('user', JSON.stringify(user));
    expect(service.getUser()).toEqual(user);
  });

  // ✅ Test 6 - Should return true when logged in
  it('should return true when user is logged in', () => {
    localStorage.setItem('token', 'test_token_123');
    expect(service.isLoggedIn()).toBeTrue();
  });

  // ✅ Test 7 - Should return false when not logged in
  it('should return false when user is not logged in', () => {
    localStorage.removeItem('token');
    expect(service.isLoggedIn()).toBeFalse();
  });

  // ✅ Test 8 - Should clear localStorage on logout
  it('should clear localStorage on logout', () => {
    localStorage.setItem('token', 'test_token_123');
    localStorage.setItem('user', JSON.stringify({ name: 'Shivank' }));
    service.logout();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  // ✅ Test 9 - Should call register API
  it('should call register API with correct data', () => {
    const registerData = {
      name: 'Shivank',
      email: 'shivank@gmail.com',
      password: 'password123'
    };

    service.register(registerData).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(registerData);
    req.flush({ message: 'Registration successful!' });
  });

  // ✅ Test 10 - Should call login API
  it('should call login API with correct data', () => {
    const loginData = {
      email: 'shivank@gmail.com',
      password: 'password123'
    };

    service.login(loginData).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(loginData);
    req.flush({ token: 'test_token', user: { name: 'Shivank' } });
  });

  // ✅ Test 11 - Should call get profile API
  it('should call get profile API', () => {
    localStorage.setItem('token', 'test_token_123');

    service.getProfile().subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/profile');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('authorization')).toBe('test_token_123');
    req.flush({ name: 'Shivank', email: 'shivank@gmail.com' });
  });

  // ✅ Test 12 - Should call update profile API
  it('should call update profile API', () => {
    localStorage.setItem('token', 'test_token_123');
    const updateData = { name: 'Shivank Tripathi' };

    service.updateProfile(updateData).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/profile');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush({ message: 'Profile updated successfully!' });
  });

  // ✅ Test 13 - Should call change password API
  it('should call change password API', () => {
    localStorage.setItem('token', 'test_token_123');
    const passwordData = {
      currentPassword: 'old_password',
      newPassword: 'new_password'
    };

    service.changePassword(passwordData).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/change-password');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(passwordData);
    req.flush({ message: 'Password changed successfully!' });
  });
});