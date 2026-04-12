#!/usr/bin/env python3
"""
Comprehensive backend API test suite for The Strand Salon booking system.
Tests all endpoints systematically according to the test plan.
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://vexo-salon-booking.preview.emergentagent.com/api"
ADMIN_EMAIL = "admin@strandsalon.ie"
ADMIN_PASSWORD = "VexoDemo2024"

class SalonAPITester:
    def __init__(self):
        self.admin_token = None
        self.customer_token = None
        self.test_results = []
        self.service_ids = []
        self.staff_ids = []
        self.booking_id = None
        self.customer_id = None
        
    def log_result(self, test_name, success, message="", response_data=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'data': response_data
        })
        
    def make_request(self, method, endpoint, data=None, headers=None, params=None):
        """Make HTTP request with error handling"""
        url = f"{BASE_URL}/{endpoint.lstrip('/')}"
        default_headers = {'Content-Type': 'application/json'}
        if headers:
            default_headers.update(headers)
            
        try:
            if method.upper() == 'GET':
                response = requests.get(url, headers=default_headers, params=params, timeout=30)
            elif method.upper() == 'POST':
                response = requests.post(url, headers=default_headers, json=data, timeout=30)
            elif method.upper() == 'PUT':
                response = requests.put(url, headers=default_headers, json=data, timeout=30)
            elif method.upper() == 'PATCH':
                response = requests.patch(url, headers=default_headers, json=data, timeout=30)
            elif method.upper() == 'DELETE':
                response = requests.delete(url, headers=default_headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {e}")
            return None
            
    def test_seed_database(self):
        """Test database seeding"""
        print("\n=== Testing Database Seeding ===")
        
        response = self.make_request('POST', '/seed')
        if response and response.status_code == 200:
            data = response.json()
            counts = data.get('data', {}).get('counts', data.get('counts', {}))
            self.log_result(
                "POST /api/seed", 
                True, 
                f"Database seeded successfully - Services: {counts.get('services', 0)}, Staff: {counts.get('staff', 0)}, Customers: {counts.get('customers', 0)}, Appointments: {counts.get('appointments', 0)}"
            )
        else:
            self.log_result("POST /api/seed", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_public_endpoints(self):
        """Test public endpoints that don't require authentication"""
        print("\n=== Testing Public Endpoints ===")
        
        # Test GET /api/services
        response = self.make_request('GET', '/services')
        if response and response.status_code == 200:
            data = response.json()
            services = data.get('data', [])
            if len(services) >= 7:
                self.service_ids = [s['id'] for s in services]
                self.log_result("GET /api/services", True, f"Retrieved {len(services)} services")
            else:
                self.log_result("GET /api/services", False, f"Expected 7+ services, got {len(services)}")
        else:
            self.log_result("GET /api/services", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test GET /api/staff
        response = self.make_request('GET', '/staff')
        if response and response.status_code == 200:
            data = response.json()
            staff = data.get('data', [])
            if len(staff) >= 3:
                self.staff_ids = [s['id'] for s in staff]
                self.log_result("GET /api/staff", True, f"Retrieved {len(staff)} staff members")
            else:
                self.log_result("GET /api/staff", False, f"Expected 3+ staff, got {len(staff)}")
        else:
            self.log_result("GET /api/staff", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_availability(self):
        """Test availability endpoint"""
        print("\n=== Testing Availability ===")
        
        if not self.service_ids or not self.staff_ids:
            self.log_result("GET /api/availability", False, "No service or staff IDs available")
            return
            
        # Test availability for tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        params = {
            'staff_id': self.staff_ids[0],
            'date': tomorrow,
            'service_id': self.service_ids[0]
        }
        
        response = self.make_request('GET', '/availability', params=params)
        if response and response.status_code == 200:
            data = response.json()
            slots = data.get('slots', [])
            self.log_result("GET /api/availability", True, f"Retrieved {len(slots)} available slots for {tomorrow}")
        else:
            self.log_result("GET /api/availability", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test availability with staff_id="any"
        params['staff_id'] = 'any'
        response = self.make_request('GET', '/availability', params=params)
        if response and response.status_code == 200:
            data = response.json()
            slots = data.get('slots', [])
            self.log_result("GET /api/availability (any staff)", True, f"Retrieved {len(slots)} available slots with auto-assignment")
        else:
            self.log_result("GET /api/availability (any staff)", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_booking_creation(self):
        """Test booking creation"""
        print("\n=== Testing Booking Creation ===")
        
        if not self.service_ids or not self.staff_ids:
            self.log_result("POST /api/bookings", False, "No service or staff IDs available")
            return
            
        # Create booking with specific staff
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        booking_data = {
            "service_id": self.service_ids[0],
            "staff_id": self.staff_ids[0],
            "date": tomorrow,
            "start_time": "10:00",
            "customer": {
                "firstName": "Test",
                "lastName": "Customer",
                "email": "test.customer@example.com",
                "phone": "+353 87 123 4567"
            },
            "notes": "Test booking"
        }
        
        response = self.make_request('POST', '/bookings', data=booking_data)
        if response and response.status_code == 200:
            data = response.json()
            booking = data.get('data', {})
            self.booking_id = booking.get('id')
            self.log_result("POST /api/bookings (specific staff)", True, f"Created booking {booking.get('reference', 'N/A')}")
        else:
            self.log_result("POST /api/bookings (specific staff)", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Create booking with auto-assignment
        booking_data['staff_id'] = 'any'
        booking_data['customer']['email'] = 'test.customer2@example.com'
        booking_data['start_time'] = '11:00'
        
        response = self.make_request('POST', '/bookings', data=booking_data)
        if response and response.status_code == 200:
            data = response.json()
            booking = data.get('data', {})
            self.log_result("POST /api/bookings (auto-assign)", True, f"Created booking {booking.get('reference', 'N/A')} with auto-assigned staff")
        else:
            self.log_result("POST /api/bookings (auto-assign)", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_booking_retrieval(self):
        """Test booking retrieval by ID"""
        print("\n=== Testing Booking Retrieval ===")
        
        if not self.booking_id:
            self.log_result("GET /api/bookings/:id", False, "No booking ID available")
            return
            
        response = self.make_request('GET', f'/bookings/{self.booking_id}')
        if response and response.status_code == 200:
            data = response.json()
            booking = data.get('data', {})
            self.log_result("GET /api/bookings/:id", True, f"Retrieved booking {booking.get('reference', 'N/A')}")
        else:
            self.log_result("GET /api/bookings/:id", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n=== Testing Authentication ===")
        
        # Test customer registration
        register_data = {
            "email": "testuser@example.com",
            "password": "TestPassword123",
            "firstName": "Test",
            "lastName": "User",
            "phone": "+353 87 999 8888"
        }
        
        response = self.make_request('POST', '/auth/register', data=register_data)
        if response and response.status_code == 200:
            data = response.json()
            self.customer_token = data.get('token')
            user = data.get('user', {})
            self.customer_id = user.get('id')
            self.log_result("POST /api/auth/register", True, f"Registered user {user.get('email', 'N/A')}")
        else:
            self.log_result("POST /api/auth/register", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test customer login
        login_data = {
            "email": "testuser@example.com",
            "password": "TestPassword123"
        }
        
        response = self.make_request('POST', '/auth/login', data=login_data)
        if response and response.status_code == 200:
            data = response.json()
            token = data.get('token')
            user = data.get('user', {})
            self.log_result("POST /api/auth/login", True, f"Logged in user {user.get('email', 'N/A')}")
            if not self.customer_token:
                self.customer_token = token
        else:
            self.log_result("POST /api/auth/login", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test auth/me endpoint
        if self.customer_token:
            headers = {'Authorization': f'Bearer {self.customer_token}'}
            response = self.make_request('GET', '/auth/me', headers=headers)
            if response and response.status_code == 200:
                data = response.json()
                user = data.get('data', {})
                self.log_result("GET /api/auth/me", True, f"Retrieved user profile for {user.get('email', 'N/A')}")
            else:
                self.log_result("GET /api/auth/me", False, f"Failed with status {response.status_code if response else 'No response'}")
        else:
            self.log_result("GET /api/auth/me", False, "No customer token available")
            
    def test_admin_login(self):
        """Test admin authentication"""
        print("\n=== Testing Admin Authentication ===")
        
        login_data = {
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        }
        
        response = self.make_request('POST', '/admin/login', data=login_data)
        if response and response.status_code == 200:
            data = response.json()
            self.admin_token = data.get('token')
            user = data.get('user', {})
            self.log_result("POST /api/admin/login", True, f"Admin logged in as {user.get('email', 'N/A')}")
        else:
            self.log_result("POST /api/admin/login", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_admin_endpoints(self):
        """Test admin-protected endpoints"""
        print("\n=== Testing Admin Endpoints ===")
        
        if not self.admin_token:
            self.log_result("Admin endpoints", False, "No admin token available")
            return
            
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        
        # Test admin stats
        response = self.make_request('GET', '/admin/stats', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            stats = data.get('data', {})
            self.log_result("GET /api/admin/stats", True, f"Retrieved stats - Today: {stats.get('today_bookings', 0)}, Week: {stats.get('week_bookings', 0)}, Clients: {stats.get('total_clients', 0)}")
        else:
            self.log_result("GET /api/admin/stats", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test admin bookings
        response = self.make_request('GET', '/admin/bookings', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            bookings = data.get('data', [])
            self.log_result("GET /api/admin/bookings", True, f"Retrieved {len(bookings)} bookings")
        else:
            self.log_result("GET /api/admin/bookings", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test admin bookings with filters
        params = {'status': 'confirmed'}
        response = self.make_request('GET', '/admin/bookings', headers=headers, params=params)
        if response and response.status_code == 200:
            data = response.json()
            bookings = data.get('data', [])
            self.log_result("GET /api/admin/bookings (filtered)", True, f"Retrieved {len(bookings)} confirmed bookings")
        else:
            self.log_result("GET /api/admin/bookings (filtered)", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test update booking status
        if self.booking_id:
            update_data = {'status': 'confirmed'}
            response = self.make_request('PATCH', f'/admin/bookings/{self.booking_id}', headers=headers, data=update_data)
            if response and response.status_code == 200:
                self.log_result("PATCH /api/admin/bookings/:id", True, "Updated booking status")
            else:
                self.log_result("PATCH /api/admin/bookings/:id", False, f"Failed with status {response.status_code if response else 'No response'}")
        else:
            self.log_result("PATCH /api/admin/bookings/:id", False, "No booking ID available")
            
        # Test admin clients
        response = self.make_request('GET', '/admin/clients', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            clients = data.get('data', [])
            self.log_result("GET /api/admin/clients", True, f"Retrieved {len(clients)} clients")
            
            # Test client detail if we have clients
            if clients and self.customer_id:
                response = self.make_request('GET', f'/admin/clients/{self.customer_id}', headers=headers)
                if response and response.status_code == 200:
                    data = response.json()
                    client = data.get('data', {})
                    self.log_result("GET /api/admin/clients/:id", True, f"Retrieved client detail for {client.get('email', 'N/A')}")
                else:
                    self.log_result("GET /api/admin/clients/:id", False, f"Failed with status {response.status_code if response else 'No response'}")
        else:
            self.log_result("GET /api/admin/clients", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test admin services
        response = self.make_request('GET', '/admin/services', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            services = data.get('data', [])
            self.log_result("GET /api/admin/services", True, f"Retrieved {len(services)} services")
        else:
            self.log_result("GET /api/admin/services", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test admin staff
        response = self.make_request('GET', '/admin/staff', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            staff = data.get('data', [])
            self.log_result("GET /api/admin/staff", True, f"Retrieved {len(staff)} staff members")
        else:
            self.log_result("GET /api/admin/staff", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test admin settings
        response = self.make_request('GET', '/admin/settings', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            settings = data.get('data', {})
            self.log_result("GET /api/admin/settings", True, f"Retrieved settings for {settings.get('business_name', 'N/A')}")
        else:
            self.log_result("GET /api/admin/settings", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def test_customer_account_endpoints(self):
        """Test customer account endpoints"""
        print("\n=== Testing Customer Account Endpoints ===")
        
        if not self.customer_token:
            self.log_result("Customer account endpoints", False, "No customer token available")
            return
            
        headers = {'Authorization': f'Bearer {self.customer_token}'}
        
        # Test customer bookings
        response = self.make_request('GET', '/account/bookings', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            bookings = data.get('data', [])
            self.log_result("GET /api/account/bookings", True, f"Retrieved {len(bookings)} customer bookings")
        else:
            self.log_result("GET /api/account/bookings", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test customer profile
        response = self.make_request('GET', '/account/profile', headers=headers)
        if response and response.status_code == 200:
            data = response.json()
            profile = data.get('data', {})
            self.log_result("GET /api/account/profile", True, f"Retrieved profile for {profile.get('email', 'N/A')}")
        else:
            self.log_result("GET /api/account/profile", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test profile update
        update_data = {
            "first_name": "Updated",
            "last_name": "Name",
            "phone": "+353 87 999 9999"
        }
        response = self.make_request('PUT', '/account/profile', headers=headers, data=update_data)
        if response and response.status_code == 200:
            self.log_result("PUT /api/account/profile", True, "Updated customer profile")
        else:
            self.log_result("PUT /api/account/profile", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test booking cancellation (if we have a booking)
        if self.booking_id:
            response = self.make_request('PATCH', f'/account/bookings/{self.booking_id}/cancel', headers=headers)
            if response and response.status_code == 200:
                self.log_result("PATCH /api/account/bookings/:id/cancel", True, "Cancelled customer booking")
            else:
                self.log_result("PATCH /api/account/bookings/:id/cancel", False, f"Failed with status {response.status_code if response else 'No response'}")
        else:
            self.log_result("PATCH /api/account/bookings/:id/cancel", False, "No booking ID available")
            
    def test_admin_crud_operations(self):
        """Test admin CRUD operations"""
        print("\n=== Testing Admin CRUD Operations ===")
        
        if not self.admin_token:
            self.log_result("Admin CRUD operations", False, "No admin token available")
            return
            
        headers = {'Authorization': f'Bearer {self.admin_token}'}
        
        # Test add service
        service_data = {
            "name": "Test Service",
            "duration_mins": 45,
            "price": 50,
            "description": "Test service description"
        }
        response = self.make_request('POST', '/admin/services', headers=headers, data=service_data)
        if response and response.status_code == 201:
            data = response.json()
            service = data.get('data', {})
            test_service_id = service.get('id')
            self.log_result("POST /api/admin/services", True, f"Created service {service.get('name', 'N/A')}")
            
            # Test update service
            if test_service_id:
                update_data = {"name": "Updated Test Service", "price": 60}
                response = self.make_request('PUT', f'/admin/services/{test_service_id}', headers=headers, data=update_data)
                if response and response.status_code == 200:
                    self.log_result("PUT /api/admin/services/:id", True, "Updated service")
                else:
                    self.log_result("PUT /api/admin/services/:id", False, f"Failed with status {response.status_code if response else 'No response'}")
        else:
            self.log_result("POST /api/admin/services", False, f"Failed with status {response.status_code if response else 'No response'}")
            
        # Test update staff
        if self.staff_ids:
            staff_update = {
                "name": "Updated Staff Name",
                "speciality": "Updated Speciality"
            }
            response = self.make_request('PUT', f'/admin/staff/{self.staff_ids[0]}', headers=headers, data=staff_update)
            if response and response.status_code == 200:
                self.log_result("PUT /api/admin/staff/:id", True, "Updated staff member")
            else:
                self.log_result("PUT /api/admin/staff/:id", False, f"Failed with status {response.status_code if response else 'No response'}")
        else:
            self.log_result("PUT /api/admin/staff/:id", False, "No staff IDs available")
            
        # Test update settings
        settings_update = {
            "business_name": "Updated Salon Name",
            "min_notice_hours": 3
        }
        response = self.make_request('PUT', '/admin/settings', headers=headers, data=settings_update)
        if response and response.status_code == 200:
            self.log_result("PUT /api/admin/settings", True, "Updated settings")
        else:
            self.log_result("PUT /api/admin/settings", False, f"Failed with status {response.status_code if response else 'No response'}")
            
    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🧪 Starting Comprehensive Backend API Tests for The Strand Salon")
        print(f"🌐 Base URL: {BASE_URL}")
        print("=" * 80)
        
        # Run tests in logical order
        self.test_seed_database()
        self.test_public_endpoints()
        self.test_availability()
        self.test_booking_creation()
        self.test_booking_retrieval()
        self.test_auth_endpoints()
        self.test_admin_login()
        self.test_admin_endpoints()
        self.test_customer_account_endpoints()
        self.test_admin_crud_operations()
        
        # Print summary
        print("\n" + "=" * 80)
        print("📊 TEST SUMMARY")
        print("=" * 80)
        
        passed = sum(1 for r in self.test_results if r['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total*100):.1f}%")
        
        if total - passed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  • {result['test']}: {result['message']}")
                    
        print("\n✅ PASSED TESTS:")
        for result in self.test_results:
            if result['success']:
                print(f"  • {result['test']}: {result['message']}")
                
        return passed == total

if __name__ == "__main__":
    tester = SalonAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)