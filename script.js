
        // *** 🛠️ KHỞI TẠO VÀ LƯU TRỮ DỮ LIỆU BẰNG LOCALSTORAGE ***

        // Thông tin admin mặc định
        const ADMIN_DEFAULT_ID = "admin";
        const ADMIN_DEFAULT_PASS = "admin";

        // Keys cho localStorage
        const STORAGE_KEY_USERS = 'stum_users';
        const STORAGE_KEY_LEAVE = 'stum_leave_requests';
        const STORAGE_KEY_NOTIFICATIONS = 'stum_notifications';
        const STORAGE_KEY_DOCUMENTS = 'stum_documents'; // <-- KEY MỚI
        const STORAGE_KEY_ATTENDANCE = 'stum_attendance_status';
        const STORAGE_KEY_ATTENDANCE_INFO = 'stum_attendance_info'; // Lưu trạng thái mở và thời gian đóng

        let currentUser = null;
        let isEditingUserByAdmin = false;

        // Cấu trúc lưu trữ thông tin điểm danh của GV
        let attendanceInfo = JSON.parse(localStorage.getItem(STORAGE_KEY_ATTENDANCE_INFO) || '{"isOpen": false, "closeTime": null}');

        function getStoredUsers() {
            let users = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');

            // Đảm bảo Admin mặc định luôn có mặt
            const adminExists = users.find(u => u.id === ADMIN_DEFAULT_ID);
            if (!adminExists) {
                users.push({
                    id: ADMIN_DEFAULT_ID,
                    password: ADMIN_DEFAULT_PASS,
                    name: "Quản trị viên",
                    email: "admin@stum.edu.vn",
                    role: "admin",
                    phone: "", address: "", dob: "",
                    faculty: "Ban Giám Hiệu", // Mới
                    major: "", // Mới
                    department: "" // Mới
                });
            }

            // Đảm bảo các tài khoản hiện tại có đủ trường thông tin cá nhân bổ sung (MỚI: Thêm 3 trường)
            users = users.map(u => ({
                ...u,
                phone: u.phone || "",
                address: u.address || "",
                dob: u.dob || "",
                faculty: u.faculty || "",
                major: u.major || "",
                department: u.department || ""
            }));

            saveUsers(users);
            return users;
        }

        function saveUsers(users) {
            localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
        }

        // Hàm chung để lấy/lưu đơn xin nghỉ
        function getLeaveRequests() {
            return JSON.parse(localStorage.getItem(STORAGE_KEY_LEAVE) || '[]');
        }

        function saveLeaveRequests(requests) {
            localStorage.setItem(STORAGE_KEY_LEAVE, JSON.stringify(requests));
        }

        // Hàm mới: Lấy/Lưu Thông báo
        function getNotifications() {
            return JSON.parse(localStorage.getItem(STORAGE_KEY_NOTIFICATIONS) || '[]');
        }

        function saveNotifications(notifications) {
            localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(notifications));
        }

        // =======================================================
        // ========== BỔ SUNG: HÀM QUẢN LÝ TÀI LIỆU ==========
        // =======================================================
        function getDocuments() {
            let documents = JSON.parse(localStorage.getItem(STORAGE_KEY_DOCUMENTS));
            // Khởi tạo dữ liệu mẫu nếu chưa có
            if (!documents) {
                documents = [
                    {
                        id: 1,
                        name: 'Slide bài giảng Tuần 1-3.pdf',
                        description: 'Tổng hợp slide 3 tuần đầu tiên của môn học. Các bạn tải về để xem lại kiến thức.',
                        subject: 'web',
                        isAssignment: false,
                        submissions: []
                    },
                    {
                        id: 2,
                        name: 'Đề bài tập lớn (Deadline: 20/12/2024)',
                        description: 'Yêu cầu sinh viên nộp file ZIP chứa source code và báo cáo. Chi tiết xem trong file.',
                        subject: 'web',
                        isAssignment: true,
                        submissions: []
                    }
                ];
                saveDocuments(documents);
            }
            return documents;
        }

        function saveDocuments(documents) {
            localStorage.setItem(STORAGE_KEY_DOCUMENTS, JSON.stringify(documents));
        }
        // =======================================================
        // =======================================================


        // Hàm lưu trữ thông tin điểm danh GV
        function saveAttendanceInfo() {
            localStorage.setItem(STORAGE_KEY_ATTENDANCE_INFO, JSON.stringify(attendanceInfo));
        }


        // *** 🔑 LOGIC ĐĂNG NHẬP/ĐĂNG XUẤT ***

        function openAuthModal() {
            document.getElementById('authModal').classList.remove('hidden');
            document.getElementById('loginForm').classList.remove('hidden');
            document.getElementById('adminRegisterForm').classList.add('hidden');
            document.getElementById('login-error-msg').classList.add('hidden');
        }

        function closeAuthModal() {
            document.getElementById('authModal').classList.add('hidden');
        }

        function openAdminRegisterModal() {
            if (currentUser && currentUser.role === 'admin') {
                document.getElementById('registerForm').reset();
                // Reset các trường Khoa/Ngành
                document.getElementById('specificFields').classList.add('hidden');
                document.getElementById('studentMajorField').classList.add('hidden');
                document.getElementById('teacherDepartmentField').classList.add('hidden');

                document.getElementById('authModal').classList.remove('hidden');
                document.getElementById('loginForm').classList.add('hidden');
                document.getElementById('adminRegisterForm').classList.remove('hidden');
                document.getElementById('register-error-msg').classList.add('hidden');
            }
        }

        // Hàm MỚI: Ẩn/hiện trường ngành/bộ môn
        function toggleSpecificFields() {
             const role = document.getElementById('register-userType').value;
             const specificFields = document.getElementById('specificFields');
             const studentMajorField = document.getElementById('studentMajorField');
             const teacherDepartmentField = document.getElementById('teacherDepartmentField');
             const facultyInput = document.getElementById('register-faculty');

             // Xóa require trước khi ẩn
             facultyInput.removeAttribute('required');

             if (role === 'student') {
                 specificFields.classList.remove('hidden');
                 studentMajorField.classList.remove('hidden');
                 teacherDepartmentField.classList.add('hidden');
                 facultyInput.setAttribute('required', 'true');
             } else if (role === 'teacher') {
                specificFields.classList.remove('hidden');
                studentMajorField.classList.add('hidden');
                teacherDepartmentField.classList.remove('hidden');
                facultyInput.setAttribute('required', 'true');
             } else {
                specificFields.classList.add('hidden');
                studentMajorField.classList.add('hidden');
                teacherDepartmentField.classList.add('hidden');
             }
        }


        function handleLogin(event) {
            event.preventDefault();
            const input = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;
            const errorMsg = document.getElementById('login-error-msg');
            errorMsg.classList.add('hidden');

            const users = getStoredUsers();

            // Tìm kiếm bằng ID HOẶC Email
            const user = users.find(u =>
                (u.id === input || u.email === input) && u.password === password
            );

            if (user) {
                // Cập nhật currentUser từ localStorage để có đủ thông tin bổ sung
                currentUser = users.find(u => u.id === user.id);
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                loginSuccess(currentUser);
                closeAuthModal();
            } else {
                errorMsg.textContent = "ID/Email hoặc Mật khẩu không chính xác.";
                errorMsg.classList.remove('hidden');
            }
        }

        function loginSuccess(user) {
            document.getElementById('landingPage').classList.add('hidden');
            document.getElementById('dashboard').classList.remove('hidden');

            document.getElementById('userName').textContent = user.name;
            document.getElementById('userRole').textContent = user.role === 'student' ? 'Sinh viên' : (user.role === 'teacher' ? 'Giảng viên' : 'Quản trị viên');
            document.getElementById('userAvatar').src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='16' fill='%23FFFFFF'/%3E%3Ctext x='16' y='20' text-anchor='middle' fill='%233B82F6' font-family='Arial' font-size='14' font-weight='bold'%3E${user.name.charAt(0).toUpperCase()}%3C/text%3E%3C/svg%3E`;

            document.getElementById('studentNav').classList.toggle('hidden', user.role !== 'student');
            document.getElementById('teacherNav').classList.toggle('hidden', user.role !== 'teacher');
            document.getElementById('adminNav').classList.toggle('hidden', user.role !== 'admin');

            let defaultNav = user.role === 'student' ? document.getElementById('studentNav') :
                             (user.role === 'teacher' ? document.getElementById('teacherNav') : document.getElementById('adminNav'));

            let defaultSection;

            // Thiết lập section mặc định theo yêu cầu sắp xếp
            if (user.role === 'admin') defaultSection = 'admin-user-management';
            else if (user.role === 'teacher') defaultSection = 'attendance'; // Điểm danh lớp
            else if (user.role === 'student') defaultSection = 'attendance'; // Điểm danh

            // Tự động active nút đầu tiên và hiển thị section mặc định
            const firstNavButton = defaultNav.querySelector(`.nav-item-horizontal[onclick*="${defaultSection}"]`);
            if (firstNavButton) {
                showSection(defaultSection, firstNavButton);
            } else {
                const firstNav = defaultNav.querySelector('.nav-item-horizontal');
                if (firstNav) showSection(firstNav.getAttribute('onclick').match(/'([^']+)'/)[1], firstNav);
            }
        }

        function logout() {
            currentUser = null;
            localStorage.removeItem('currentUser');
            document.getElementById('dashboard').classList.add('hidden');
            document.getElementById('landingPage').classList.remove('hidden');
            document.getElementById('login-username').value = '';
            document.getElementById('login-password').value = '';
        }

        // *** 🔑 CHỨC NĂNG QUÊN MẬT KHẨU (Giữ nguyên) ***
        function openForgotPasswordModal() {
            closeAuthModal();
            document.getElementById('forgotPasswordModal').classList.remove('hidden');
            document.getElementById('forgot-error-msg').classList.add('hidden');
            document.getElementById('forgot-success-msg').classList.add('hidden');
            document.getElementById('forgot-id').value = '';
            document.getElementById('forgot-email').value = '';
        }

        function closeForgotPasswordModal() {
            document.getElementById('forgotPasswordModal').classList.add('hidden');
            openAuthModal(); // Trở về màn hình đăng nhập
        }

        function handleForgotPassword(event) {
            event.preventDefault();
            const id = document.getElementById('forgot-id').value.trim();
            const email = document.getElementById('forgot-email').value.trim();
            const errorMsg = document.getElementById('forgot-error-msg');
            const successMsg = document.getElementById('forgot-success-msg');
            errorMsg.classList.add('hidden');
            successMsg.classList.add('hidden');

            const users = getStoredUsers();

            const user = users.find(u =>
                (u.id === id) && u.email === email
            );

            if (user) {
                successMsg.textContent = `Đã gửi link lấy lại mật khẩu tới email "${user.email}". Vui lòng kiểm tra.`;
                successMsg.classList.remove('hidden');

                console.log(`[Mô phỏng] Link lấy lại mật khẩu đã gửi đến ${user.email}. Mật khẩu hiện tại: ${user.password}`);

                setTimeout(() => {
                    closeForgotPasswordModal();
                }, 3000);

            } else {
                errorMsg.textContent = "Mã số/ID hoặc Email đã đăng ký không khớp. Vui lòng thử lại.";
                errorMsg.classList.remove('hidden');
            }
        }


        // *** 👤 CHỨC NĂNG THÔNG TIN CÁ NHÂN CHUNG (Cập nhật) ***
        function openUserInfoModal() {
            isEditingUserByAdmin = false;
            if (!currentUser) return;

            setupUserInfoModal(currentUser);

            // ID và Role luôn bị khóa khi user tự xem/sửa thông tin
            document.getElementById('info-id').readOnly = true;
            document.getElementById('info-role').disabled = true;
            document.getElementById('password-field-container').classList.add('hidden');

            const submitButton = document.querySelector('#editUserInfoForm button[type="submit"]');

            if (currentUser.id === ADMIN_DEFAULT_ID) {
                document.getElementById('info-name').readOnly = true;
                document.getElementById('info-email').readOnly = true;
                document.getElementById('info-phone').readOnly = true;
                document.getElementById('info-address').readOnly = true;
                document.getElementById('info-dob').readOnly = true;
                document.getElementById('info-faculty').readOnly = true;
                document.getElementById('info-major-or-department').readOnly = true;
                document.getElementById('userInfoTitle').textContent = 'Thông tin cá nhân (Admin mặc định)';
                submitButton.textContent = 'Đã khóa';
                submitButton.disabled = true;

            } else {
                document.getElementById('info-name').readOnly = false;
                document.getElementById('info-email').readOnly = false;
                document.getElementById('info-phone').readOnly = false;
                document.getElementById('info-address').readOnly = false;
                document.getElementById('info-dob').readOnly = false;
                document.getElementById('info-faculty').readOnly = false;
                document.getElementById('info-major-or-department').readOnly = false;
                document.getElementById('userInfoTitle').textContent = 'Chỉnh sửa thông tin cá nhân';
                submitButton.innerHTML = '<i class="fas fa-save mr-2"></i>Lưu thay đổi';
                submitButton.disabled = false;
                submitButton.onclick = handleEditUserInfo;
            }

            document.getElementById('userInfoModal').classList.remove('hidden');
        }

        function closeUserInfoModal() {
            document.getElementById('userInfoModal').classList.add('hidden');
            localStorage.removeItem('editingUserId');
        }

        function handleEditUserInfo(event) {
            event.preventDefault();

            const targetId = isEditingUserByAdmin ? localStorage.getItem('editingUserId') : currentUser.id;
            if (!targetId) return;


            const newId = document.getElementById('info-id').value.trim();
            const newName = document.getElementById('info-name').value.trim();
            const newEmail = document.getElementById('info-email').value.trim();
            const newRole = document.getElementById('info-role').value;
            const newPassword = document.getElementById('info-password').value;
            const newPhone = document.getElementById('info-phone').value.trim();
            const newAddress = document.getElementById('info-address').value.trim();
            const newDob = document.getElementById('info-dob').value.trim();
            const newFaculty = document.getElementById('info-faculty').value.trim();
            const newMajorOrDept = document.getElementById('info-major-or-department').value.trim();

            let users = getStoredUsers();
            const userIndex = users.findIndex(u => u.id === targetId);

            if (userIndex !== -1) {
                if (newId !== targetId && users.some(u => u.id === newId)) {
                       alert('Lỗi: Mã số/ID mới đã tồn tại. Vui lòng chọn ID khác.');
                       return;
                }

                users[userIndex].id = newId;
                users[userIndex].name = newName;
                users[userIndex].email = newEmail;
                users[userIndex].role = newRole;
                if (newPassword) {
                    users[userIndex].password = newPassword;
                }
                users[userIndex].phone = newPhone;
                users[userIndex].address = newAddress;
                users[userIndex].dob = newDob;

                users[userIndex].faculty = newFaculty;
                if (newRole === 'student') {
                    users[userIndex].major = newMajorOrDept;
                    users[userIndex].department = "";
                } else if (newRole === 'teacher') {
                    users[userIndex].department = newMajorOrDept;
                    users[userIndex].major = "";
                } else {
                    users[userIndex].major = "";
                    users[userIndex].department = "";
                }

                if (targetId === currentUser.id && !isEditingUserByAdmin) {
                    currentUser = users[userIndex];
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    document.getElementById('userName').textContent = currentUser.name;
                }

                saveUsers(users);

                alert(`Đã cập nhật thông tin thành công.`);
                closeUserInfoModal();

                if(isEditingUserByAdmin) {
                    renderUserManagementList();
                }
            }
        }

        function setupUserInfoModal(user, isAdminEdit = false) {
            document.getElementById('info-id').value = user.id;
            document.getElementById('info-role').value = user.role;
            document.getElementById('info-name').value = user.name || '';
            document.getElementById('info-email').value = user.email || '';
            document.getElementById('info-phone').value = user.phone || '';
            document.getElementById('info-address').value = user.address || '';
            document.getElementById('info-dob').value = user.dob || '';
            document.getElementById('info-password').value = '';

            document.getElementById('info-faculty').value = user.faculty || '';
            const majorOrDeptInput = document.getElementById('info-major-or-department');
            const majorLabel = document.getElementById('info-major-label');

            if (user.role === 'student') {
                majorLabel.textContent = 'Ngành';
                majorOrDeptInput.value = user.major || '';
            } else if (user.role === 'teacher') {
                majorLabel.textContent = 'Bộ môn';
                majorOrDeptInput.value = user.department || '';
            } else {
                majorLabel.textContent = 'Bộ phận'; // Admin
                majorOrDeptInput.value = '';
            }

            document.getElementById('password-field-container').classList.toggle('hidden', !isAdminEdit);
        }


        // *** ⚙️ CHỨC NĂNG CHUNG: CHUYỂN SECTION ***

        function showSection(sectionId, element) {
            document.querySelectorAll('.dashboard-section').forEach(section => {
                section.classList.add('hidden');
            });
            document.querySelectorAll('.nav-item-horizontal').forEach(nav => {
                nav.classList.remove('active');
            });

            const targetSection = document.getElementById(`${sectionId}-section`);
            if (targetSection) {
                targetSection.classList.remove('hidden');
            } else if (sectionId === 'admin-user-management') {
                 document.getElementById('admin-user-management-section').classList.remove('hidden');
            } else if (sectionId === 'leave-approval') {
                 document.getElementById('leave-approval-section').classList.remove('hidden');
            } else if (sectionId === 'leave') {
                document.getElementById('leave-section').classList.remove('hidden');
            }

            if (sectionId === 'attendance') {
                document.getElementById('studentAttendance').classList.toggle('hidden', currentUser.role !== 'student');
                document.getElementById('teacherAttendance').classList.toggle('hidden', currentUser.role === 'student');
                if (currentUser.role === 'student') {
                    loadStudentAttendanceStatus();
                } else {
                    loadTeacherAttendanceList();
                    setupTeacherAttendanceControls(); // Thiết lập nút và giờ đóng
                }
            } else if (sectionId === 'schedule') {
                renderSchedule(currentUser.role);
            } else if (sectionId === 'documents') {
                 document.getElementById('studentDocuments').classList.toggle('hidden', currentUser.role !== 'student');
                 document.getElementById('teacherDocuments').classList.toggle('hidden', currentUser.role === 'student');
                 if (currentUser.role === 'student') {
                    renderStudentDocuments();
                 } else {
                    renderTeacherDocuments();
                 }
            } else if (sectionId === 'leave-approval') {
                 renderLeaveApprovalList();
            } else if (sectionId === 'admin-user-management') {
                 renderUserManagementList();
            } else if (sectionId === 'reports') {
                 document.getElementById('teacherReports').classList.toggle('hidden', currentUser.role !== 'teacher');
                 document.getElementById('adminReports').classList.toggle('hidden', currentUser.role !== 'admin');
                 if (currentUser.role === 'admin') {
                      document.getElementById('total-users').textContent = getStoredUsers().filter(u => u.role !== 'admin').length + 1;
                 }
            } else if (sectionId === 'leave') {
                if (currentUser.role === 'student') {
                    renderSentLeaveRequests();
                } else {
                     document.getElementById('leave-section').classList.add('hidden');
                }
            } else if (sectionId === 'notifications') {
                if (currentUser.role === 'admin' || currentUser.role === 'teacher') {
                    document.getElementById('createNotificationContainer').classList.remove('hidden');
                    document.getElementById('notificationHistory').classList.remove('hidden');
                    document.getElementById('viewNotificationsContainer').classList.remove('lg:col-span-1');
                    document.getElementById('viewNotificationsContainer').classList.add('lg:col-span-1');

                    document.getElementById('notif-view-title').textContent = 'Thông báo chung';
                    renderNotificationHistory();
                } else {
                    document.getElementById('createNotificationContainer').classList.add('hidden');
                    document.getElementById('notificationHistory').classList.add('hidden');
                    document.getElementById('viewNotificationsContainer').classList.remove('lg:col-span-1');
                    document.getElementById('viewNotificationsContainer').classList.add('lg:col-span-2');

                    document.getElementById('notif-view-title').textContent = 'Thông báo dành cho bạn';
                }
                renderUserNotifications();
            }

            if (element) {
                 element.classList.add('active');
            }
        }

        // *** 🔔 CHỨC NĂNG THÔNG BÁO (Giữ nguyên) ***

        function handleCreateNotification(event) {
            event.preventDefault();
            const target = document.getElementById('notif-target').value;
            const title = document.getElementById('notif-title').value;
            const content = document.getElementById('notif-content').value;
            const attachmentFile = document.getElementById('notif-attachment').files[0];
            const attachmentName = attachmentFile ? attachmentFile.name : 'Không có';

            const today = new Date();
            const dateStr = today.toLocaleDateString('vi-VN');
            const timeStr = today.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

            const newNotification = {
                id: Date.now(),
                sender: currentUser.name,
                senderId: currentUser.id,
                target,
                title,
                content,
                attachment: attachmentName,
                date: `${timeStr} - ${dateStr}`,
                createdTime: Date.now()
            };

            let notifications = getNotifications();
            notifications.push(newNotification);
            saveNotifications(notifications);

            alert(`Thông báo đã được đăng thành công! (Đến: ${target})`);
            document.getElementById('notif-title').value = '';
            document.getElementById('notif-content').value = '';
            document.getElementById('notif-attachment').value = '';

            renderUserNotifications();
            renderNotificationHistory();
        }

        function renderUserNotifications() {
            const listElement = document.getElementById('notificationList');
            listElement.innerHTML = '';

            const notifications = getNotifications();

            const filteredNotifications = notifications.filter(n =>
                n.target === 'all' ||
                (currentUser.role === 'student' && n.target === 'students') ||
                (currentUser.role === 'teacher' && n.target === 'teachers') ||
                (currentUser.role === 'admin')
            );

            if (filteredNotifications.length === 0) {
                listElement.innerHTML = '<p class="text-gray-500">Hiện không có thông báo nào dành cho bạn.</p>';
                return;
            }

            filteredNotifications.sort((a, b) => b.id - a.id);

            filteredNotifications.forEach(notif => {
                const attachmentHtml = notif.attachment && notif.attachment !== 'Không có' ?
                    `<p class="text-xs text-blue-500 mt-1"><i class="fas fa-paperclip mr-1"></i>Đính kèm</p>` : '';

                listElement.innerHTML += `
                    <div class="notification-item border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition duration-200 border-l-4 border-blue-500 relative cursor-pointer"
                         onclick="openViewNotificationModal(${notif.id})">
                        <div class="flex justify-between items-start mb-2">
                            <h4 class="font-bold text-lg text-blue-700">${notif.title}</h4>
                            <span class="text-xs text-gray-500">${notif.date}</span>
                        </div>
                        <p class="text-gray-700 truncate">${notif.content}</p>
                        ${attachmentHtml}
                    </div>
                `;
            });
        }

        function openViewNotificationModal(id) {
            const notifications = getNotifications();
            const notif = notifications.find(n => n.id === id);
            if (!notif) return alert('Không tìm thấy thông báo này.');

            document.getElementById('view-notif-title').innerHTML = `<i class="fas fa-info-circle mr-2"></i>${notif.title}`;
            document.getElementById('view-notif-sender').textContent = notif.sender;
            document.getElementById('view-notif-date').textContent = notif.date;
            document.getElementById('view-notif-content').textContent = notif.content;

            const targetText = notif.target === 'all' ? 'Tất cả (SV & GV)' : (notif.target === 'students' ? 'Chỉ Sinh viên' : 'Chỉ Giảng viên');
            document.getElementById('view-notif-target-text').textContent = targetText;

            const attachmentName = notif.attachment && notif.attachment !== 'Không có' ? notif.attachment : 'Không có tệp đính kèm';
            document.getElementById('view-attachment-name').textContent = attachmentName;

            const downloadBtn = document.getElementById('download-attachment-btn');
            if (attachmentName !== 'Không có tệp đính kèm') {
                downloadBtn.classList.remove('hidden');
                downloadBtn.onclick = () => downloadAttachment(attachmentName);
            } else {
                 downloadBtn.classList.add('hidden');
            }

            document.getElementById('viewNotificationModal').classList.remove('hidden');
        }

        function closeViewNotificationModal() {
             document.getElementById('viewNotificationModal').classList.add('hidden');
        }

        function downloadAttachment(filename) {
            alert(`Mô phỏng: Đang tải xuống tệp đính kèm: "${filename}"`);
        }

        function renderNotificationHistory() {
            if (currentUser.role !== 'admin' && currentUser.role !== 'teacher') return;

            const historyList = document.getElementById('historyList');
            historyList.innerHTML = '';

            const notifications = getNotifications();

            const manageNotifications = currentUser.role === 'admin'
                ? notifications
                : notifications.filter(n => n.senderId === currentUser.id);

            if (manageNotifications.length === 0) {
                 historyList.innerHTML = `<p class="text-gray-500">Chưa có thông báo nào được tạo.</p>`;
                 return;
            }

            manageNotifications.sort((a, b) => b.createdTime - a.createdTime);

            manageNotifications.forEach(notif => {
                 const targetBadge = notif.target === 'all' ? 'Tất cả' : (notif.target === 'students' ? 'SV' : 'GV');

                 historyList.innerHTML += `
                    <div class="notification-item border rounded-lg p-4 bg-gray-50 shadow-sm relative">
                        <div class="flex justify-between items-start">
                            <div>
                                <h4 class="font-bold text-base text-gray-800">${notif.title}</h4>
                                <p class="text-sm text-gray-600 mt-1">Đến: <span class="font-medium text-blue-700">${targetBadge}</span> | Ngày: ${notif.date}</p>
                            </div>
                            <div class="notification-admin-actions flex space-x-2">
                                <button onclick="openEditNotificationModal(${notif.id})" class="text-yellow-600 hover:text-yellow-800 text-sm"><i class="fas fa-edit"></i> Sửa</button>
                                <button onclick="deleteNotification(${notif.id})" class="text-red-600 hover:text-red-800 text-sm"><i class="fas fa-trash"></i> Xóa</button>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        function openEditNotificationModal(id) {
            const notifications = getNotifications();
            const notif = notifications.find(n => n.id === id);
            if (!notif) return alert('Không tìm thấy thông báo này.');

            document.getElementById('edit-notif-id').value = id;
            document.getElementById('edit-notif-target').value = notif.target;
            document.getElementById('edit-notif-title').value = notif.title;
            document.getElementById('edit-notif-content').value = notif.content;
            document.getElementById('edit-notif-current-attachment').textContent = notif.attachment || 'Không có tệp đính kèm';
            document.getElementById('edit-notif-attachment').value = '';

            document.getElementById('editNotificationModal').classList.remove('hidden');
        }

        function closeEditNotificationModal() {
             document.getElementById('editNotificationModal').classList.add('hidden');
        }

        function handleEditNotification(event) {
            event.preventDefault();
            const id = parseInt(document.getElementById('edit-notif-id').value);
            const target = document.getElementById('edit-notif-target').value;
            const title = document.getElementById('edit-notif-title').value;
            const content = document.getElementById('edit-notif-content').value;
            const attachmentFile = document.getElementById('edit-notif-attachment').files[0];

            let notifications = getNotifications();
            const index = notifications.findIndex(n => n.id === id);

            if (index !== -1) {
                notifications[index].target = target;
                notifications[index].title = title;
                notifications[index].content = content;

                if (attachmentFile) {
                    notifications[index].attachment = attachmentFile.name;
                }

                const today = new Date();
                const dateStr = today.toLocaleDateString('vi-VN');
                const timeStr = today.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                notifications[index].date = `${timeStr} - ${dateStr} (Đã sửa)`;

                saveNotifications(notifications);
                alert('Thông báo đã được cập nhật thành công!');
                closeEditNotificationModal();
                renderUserNotifications();
                renderNotificationHistory();
            }
        }

        function deleteNotification(id) {
            if (confirm(`Bạn có chắc chắn muốn xóa thông báo ID #${id} này không?`)) {
                let notifications = getNotifications();
                notifications = notifications.filter(n => n.id !== id);
                saveNotifications(notifications);
                alert(`Đã xóa thông báo ID #${id}.`);
                renderUserNotifications();
                renderNotificationHistory();
            }
        }


        // *** 👨‍💼 CHỨC NĂNG ADMIN: QUẢN LÝ USER (Cập nhật) ***

        function handleAdminRegister(event) {
            event.preventDefault();
            const id = document.getElementById('register-id').value.trim();
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const role = document.getElementById('register-userType').value;
            const password = document.getElementById('register-password').value;
            const faculty = document.getElementById('register-faculty').value.trim();
            const major = document.getElementById('register-major').value.trim();
            const department = document.getElementById('register-department').value.trim();

            const errorMsg = document.getElementById('register-error-msg');
            errorMsg.classList.add('hidden');

            const users = getStoredUsers();
            if (users.find(u => u.id === id)) {
                errorMsg.textContent = "Mã số (ID) này đã được sử dụng.";
                errorMsg.classList.remove('hidden');
                return;
            }

            let userMajor = '';
            let userDepartment = '';

            if (role === 'student') {
                userMajor = major;
            } else if (role === 'teacher') {
                userDepartment = department;
            }

            const newUser = {
                id,
                name,
                email,
                role,
                password,
                phone: "",
                address: "",
                dob: "",
                faculty: faculty,
                major: userMajor,
                department: userDepartment
            };

            users.push(newUser);
            saveUsers(users);

            document.getElementById('registerForm').reset();
            closeAuthModal();
            alert(`Tài khoản ${id} (${role}) đã được tạo thành công.`);
            renderUserManagementList();
        }

        function renderUserManagementList() {
            const listElement = document.getElementById('user-management-list');
            listElement.innerHTML = '';
            const users = getStoredUsers();

            users.forEach(user => {
                const roleBadge = user.role === 'student' ? '<span class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">SV</span>' :
                                  (user.role === 'teacher' ? '<span class="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">GV</span>' :
                                  '<span class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">Admin</span>');

                let infoDetail = '';
                if (user.role === 'student') {
                     infoDetail = `${user.faculty} | Ngành: ${user.major}`;
                } else if (user.role === 'teacher') {
                     infoDetail = `${user.faculty} | Bộ môn: ${user.department}`;
                } else {
                     infoDetail = `${user.faculty}`;
                }

                const canEdit = user.id === ADMIN_DEFAULT_ID ? false : true;

                const actions = !canEdit ? '<span class="text-gray-400">Không sửa/xóa</span>' :
                    `<button onclick="openAdminEditUserModal('${user.id}')" class="text-blue-600 hover:underline"><i class="fas fa-edit"></i> Sửa</button>
                     <button onclick="deleteUser('${user.id}')" class="text-red-600 hover:underline ml-2"><i class="fas fa-trash"></i> Xóa</button>`;

                const row = `
                    <tr class="border-b" data-id="${user.id}">
                        <td class="py-3 px-4">${user.id}</td>
                        <td class="py-3 px-4">${user.name}</td>
                        <td class="py-3 px-4">${roleBadge}</td>
                        <td class="py-3 px-4 text-sm text-gray-700">${infoDetail}</td>
                        <td class="py-3 px-4">${actions}</td>
                    </tr>
                `;
                listElement.innerHTML += row;
            });
        }

        function openAdminEditUserModal(targetId) {
            isEditingUserByAdmin = true;
            const users = getStoredUsers();
            const targetUser = users.find(u => u.id === targetId);
            if (!targetUser) return;

            localStorage.setItem('editingUserId', targetId);

            setupUserInfoModal(targetUser, true);

            document.getElementById('info-id').readOnly = false;
            document.getElementById('info-role').disabled = false;
            document.getElementById('info-name').readOnly = false;
            document.getElementById('info-email').readOnly = false;
            document.getElementById('info-phone').readOnly = false;
            document.getElementById('info-address').readOnly = false;
            document.getElementById('info-dob').readOnly = false;
            document.getElementById('info-faculty').readOnly = false;
            document.getElementById('info-major-or-department').readOnly = false;

            document.getElementById('userInfoTitle').textContent = `Admin: Sửa tài khoản ${targetId}`;

            const submitButton = document.querySelector('#editUserInfoForm button[type="submit"]');
            submitButton.textContent = 'Cập nhật tài khoản';
            submitButton.onclick = handleEditUserInfo;
            submitButton.disabled = false;


            document.getElementById('userInfoModal').classList.remove('hidden');
        }

        function deleteUser(id) {
            if (confirm(`Bạn có chắc chắn muốn xóa tài khoản ${id} không?`)) {
                let users = getStoredUsers();
                users = users.filter(u => u.id !== id);
                saveUsers(users);
                renderUserManagementList();
                alert(`Đã xóa tài khoản ${id}.`);
            }
        }

        function renderSchedule(role) {
            const titleEl = document.getElementById('schedule-title');
            const contentEl = document.getElementById('schedule-content');
            contentEl.innerHTML = '';

            if (role === 'admin') {
                titleEl.textContent = 'Lịch Công tác & Lịch Họp tuần này';
                contentEl.innerHTML = `
                    <div class="border rounded-lg p-4 bg-red-50"><h4 class="font-medium text-lg text-red-800"><i class="fas fa-briefcase mr-2"></i>Họp Ban Giám hiệu (Thứ 3, 9:00 - 11:00)</h4><p class="text-sm text-gray-600 mt-1">Phòng họp chính, Tòa Hiệu bộ</p></div>
                    <div class="border rounded-lg p-4 bg-green-50"><h4 class="font-medium text-lg text-green-800"><i class="fas fa-calendar-check mr-2"></i>Giám sát Lịch dạy Khoa CNTT (Thứ 5)</h4><p class="text-sm text-gray-600 mt-1">Kiểm tra ngẫu nhiên các lớp</p></div>
                `;
            } else if (role === 'teacher') {
                titleEl.textContent = 'Lịch Dạy & Công tác tuần này';
                contentEl.innerHTML = `
                    <div class="border rounded-lg p-4 bg-yellow-50"><h4 class="font-medium text-lg text-yellow-800"><i class="fas fa-chalkboard-teacher mr-2"></i>Giảng dạy: Lập trình Web (Thứ 2, 8:00 - 10:00)</h4><p class="text-sm text-gray-600 mt-1">Phòng A101 | Lớp: IT2024</p></div>
                    <div class="border rounded-lg p-4 bg-blue-50"><h4 class="font-medium text-lg text-blue-800"><i class="fas fa-briefcase mr-2"></i>Họp khoa Công nghệ thông tin (Thứ 2, 15:00 - 17:00)</h4><p class="text-sm text-gray-600 mt-1">Phòng họp 10, Tòa Hiệu bộ</p></div>
                `;
            } else if (role === 'student') {
                titleEl.textContent = 'Lịch học tuần này';
                contentEl.innerHTML = `
                    <div class="border rounded-lg p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500"><span class="font-medium">Lập trình Web (Thứ 2, 8:00 - 10:00)</span><p class="text-sm text-gray-600">GV: Nguyễn Văn X | Phòng A101</p></div>
                    <div class="border rounded-lg p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border-l-4 border-purple-500"><span class="font-medium">Cơ sở dữ liệu (Thứ 2, 13:00 - 15:00)</span><p class="text-sm text-gray-600">GV: Trần Thị Y | Phòng B205</p></div>
                `;
            }
        }



        // *** 👨‍🏫 CHỨC NĂNG GIẢNG VIÊN: PHÊ DUYỆT ĐƠN NGHỈ (Giữ nguyên) ***

        function renderLeaveApprovalList() {
            const pendingList = document.getElementById('pending-leave-approval-list');
            const processedList = document.getElementById('processed-leave-approval-list');
            pendingList.innerHTML = '';
            processedList.innerHTML = '';

            let requests = getLeaveRequests();
            let pendingRequests = [];
            let processedRequests = [];

            if (currentUser.role === 'teacher') {
                pendingRequests = requests.filter(r => r.status === 'pending' && r.type === 'student');
                processedRequests = requests.filter(r => (r.status === 'approved' || r.status === 'rejected') && r.type === 'student').sort((a, b) => b.id - a.id);

                document.querySelector('#leave-approval-section h2').textContent = 'Phê duyệt đơn xin nghỉ (Sinh viên)';
                document.getElementById('processed-requests-container').classList.remove('hidden');

            } else if (currentUser.role === 'admin') {
                document.querySelector('#leave-approval-section h2').textContent = 'Phê duyệt đơn (Chỉ GV duyệt đơn SV)';
                document.getElementById('processed-requests-container').classList.add('hidden');
                pendingList.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-gray-500">Quản trị viên không có quyền xử lý đơn xin nghỉ của sinh viên.</td></tr>`;
                return;
            }

            if (pendingRequests.length === 0) {
                pendingList.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-gray-500">Không có đơn xin nghỉ nào cần phê duyệt.</td></tr>`;
            } else {
                pendingRequests.forEach(req => {
                    const row = `
                        <tr class="border-b bg-yellow-50" data-id="${req.id}">
                            <td class="py-3 px-4">${req.requesterId}</td>
                            <td class="py-3 px-4">${req.requesterName}</td>
                            <td class="py-3 px-4">${req.subject || 'N/A'}</td>
                            <td class="py-3 px-4">${req.date}</td>
                            <td class="py-3 px-4 text-sm">${req.reason.substring(0, 50)}...</td>
                            <td class="py-3 px-4 space-x-2">
                                <button onclick="updateLeaveStatus(${req.id}, 'approved')" class="text-green-600 hover:underline"><i class="fas fa-check"></i> Duyệt</button>
                                <button onclick="updateLeaveStatus(${req.id}, 'rejected')" class="text-red-600 hover:underline ml-2"><i class="fas fa-times"></i> Từ chối</button>
                            </td>
                        </tr>
                    `;
                    pendingList.innerHTML += row;
                });
            }

            if (processedRequests.length === 0) {
                processedList.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-gray-500">Chưa có đơn nào được xử lý.</td></tr>`;
            } else {
                processedRequests.forEach(req => {
                    const statusBadge = req.status === 'approved' ?
                        `<span class="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs">Đã duyệt</span>` :
                        `<span class="bg-red-100 text-red-800 px-2 py-0.5 rounded-full text-xs">Từ chối</span>`;

                    const row = `
                        <tr class="border-b" data-id="${req.id}">
                            <td class="py-3 px-4">${req.requesterId}</td>
                            <td class="py-3 px-4">${req.requesterName}</td>
                            <td class="py-3 px-4">${req.subject || 'N/A'}</td>
                            <td class="py-3 px-4">${req.date}</td>
                            <td class="py-3 px-4">${statusBadge}</td>
                            <td class="py-3 px-4 text-sm text-gray-600">${req.approvedDate || 'N/A'}</td>
                        </tr>
                    `;
                    processedList.innerHTML += row;
                });
            }
        }

        function updateLeaveStatus(id, status) {
            let requests = getLeaveRequests();
            const index = requests.findIndex(r => r.id === id);

            if (index !== -1) {
                requests[index].status = status;
                requests[index].approverId = currentUser.id;
                requests[index].approvedDate = new Date().toLocaleDateString('vi-VN');
                saveLeaveRequests(requests);

                renderLeaveApprovalList();

                const requester = requests[index].type === 'student' ? 'Sinh viên' : 'Người dùng';
                alert(`Đơn xin nghỉ #${id} của ${requester} (${requests[index].requesterId}) đã được ${status === 'approved' ? 'DUYỆT' : 'TỪ CHỐI'}.`);

                renderSentLeaveRequests();
            }
        }

        // *** 🧑‍🎓 CHỨC NĂNG SINH VIÊN: GỬI ĐƠN XIN NGHỈ (Giữ nguyên) ***

        function handleLeaveRequest(event) {
            event.preventDefault();
            const subject = document.getElementById('leave-subject').value;
            const date = document.getElementById('leave-date').value;
            const reason = document.getElementById('leave-reason').value;
            const attachmentFile = document.getElementById('leave-attachment').files[0];
            const attachmentName = attachmentFile ? attachmentFile.name : 'Không có';

            const newRequest = {
                id: Date.now(),
                requesterId: currentUser.id,
                requesterName: currentUser.name,
                type: 'student',
                subject,
                date,
                reason,
                attachment: attachmentName,
                status: 'pending'
            };

            let requests = getLeaveRequests();
            requests.push(newRequest);
            saveLeaveRequests(requests);

            document.getElementById('leave-subject').value = 'Lập trình Web';
            document.getElementById('leave-date').value = '';
            document.getElementById('leave-reason').value = '';
            document.getElementById('leave-attachment').value = '';

            alert(`Đơn xin nghỉ đã được gửi thành công! Chờ Giảng viên phê duyệt.`);

            renderSentLeaveRequests();
        }

        function renderSentLeaveRequests() {
            if (!currentUser || currentUser.role !== 'student') return;
            const listElement = document.getElementById('sentLeaveRequests');
            listElement.innerHTML = '';

            const requests = getLeaveRequests();
            const userRequests = requests.filter(r => r.requesterId === currentUser.id && r.type === 'student').sort((a, b) => b.id - a.id);

            if (userRequests.length === 0) {
                listElement.innerHTML = '<p class="text-gray-500">Chưa có đơn xin nghỉ nào được gửi.</p>';
                return;
            }

            userRequests.forEach(req => {
                let statusBadge;
                let statusClass;
                let approverInfo = '';

                if (req.status === 'pending') {
                    statusBadge = 'Chờ duyệt';
                    statusClass = 'bg-yellow-100 text-yellow-800 border-yellow-500';
                } else if (req.status === 'approved') {
                    statusBadge = 'Đã duyệt';
                    statusClass = 'bg-green-100 text-green-800 border-green-500';
                    approverInfo = req.approverId ? `Duyệt bởi GV: ${req.approverId} (${req.approvedDate})` : '';
                } else if (req.status === 'rejected') {
                    statusBadge = 'Từ chối';
                    statusClass = 'bg-red-100 text-red-800 border-red-500';
                    approverInfo = req.approverId ? `Xử lý bởi GV: ${req.approverId} (${req.approvedDate})` : '';
                }

                listElement.innerHTML += `
                    <li class="p-3 border rounded-lg flex justify-between items-center border-l-4 ${statusClass}">
                        <div>
                            <span class="font-medium">Môn: ${req.subject} (Ngày: ${req.date})</span>
                            <p class="text-gray-500 text-xs">${req.reason.substring(0, 50)}... | Minh chứng: ${req.attachment}</p>
                            ${approverInfo ? `<p class="text-gray-400 text-xs mt-1"><i class="fas fa-user-check mr-1"></i>${approverInfo}</p>` : ''}
                        </div>
                        <span class="${statusClass} px-2 py-0.5 rounded-full text-xs font-medium border-0">${statusBadge}</span>
                    </li>
                `;
            });
        }

        // *** Chức năng Điểm danh (Giữ nguyên) ***

        let countdownInterval = null;

        function setupTeacherAttendanceControls() {
            const closeTimeInput = document.getElementById('close-time');
            closeTimeInput.value = attendanceInfo.closeTime || '';
            closeTimeInput.disabled = attendanceInfo.isOpen;

            if (attendanceInfo.isOpen && attendanceInfo.closeTime) {
                startCountdown(attendanceInfo.closeTime);
            } else {
                 clearInterval(countdownInterval);
                 document.getElementById('teacher-closing-countdown').textContent = attendanceInfo.isOpen ? 'Đóng thủ công' : '';
            }
        }

        function startCountdown(closeTime) {
            clearInterval(countdownInterval);

            const closeDateTime = new Date();
            const [hours, minutes] = closeTime.split(':').map(Number);
            closeDateTime.setHours(hours, minutes, 0, 0);

            countdownInterval = setInterval(() => {
                const now = new Date();
                const diff = closeDateTime.getTime() - now.getTime();

                if (diff <= 0) {
                    clearInterval(countdownInterval);
                    stopTeacherAttendance(true); // Tự động đóng
                    return;
                }

                const totalSeconds = Math.floor(diff / 1000);
                const min = Math.floor(totalSeconds / 60);
                const sec = totalSeconds % 60;

                const countdownText = `Tự động đóng sau: ${min} phút ${sec} giây`;
                document.getElementById('teacher-closing-countdown').textContent = countdownText;
                document.getElementById('attendance-closing-time').textContent = `Thời gian còn lại: ${min} phút ${sec} giây`;

            }, 1000);
        }

        function loadStudentAttendanceStatus() {
            const statusData = JSON.parse(localStorage.getItem(STORAGE_KEY_ATTENDANCE) || '{}');
            const studentStatus = statusData[currentUser.id] || {};

            const webStatus = studentStatus['web'] || { status: 'Chưa điểm danh', badge: 'bg-yellow-100 text-yellow-800' };
            const dbStatus = studentStatus['db'] || { status: 'Chưa điểm danh', badge: 'bg-yellow-100 text-yellow-800' };

            document.querySelector(`[data-subject="web"]`).innerHTML = `<span class="${webStatus.badge} px-3 py-1 rounded-full text-sm">${webStatus.status}</span>`;
            document.querySelector(`[data-subject="db"]`).innerHTML = `<span class="${dbStatus.badge} px-3 py-1 rounded-full text-sm">${dbStatus.status}</span>`;

            attendanceInfo = JSON.parse(localStorage.getItem(STORAGE_KEY_ATTENDANCE_INFO) || '{"isOpen": false, "closeTime": null}');

            document.getElementById('attendanceNotAvailable').classList.toggle('hidden', attendanceInfo.isOpen);
            document.getElementById('attendanceAvailable').classList.toggle('hidden', !attendanceInfo.isOpen);

            const hasAttended = dbStatus.status.includes('Đã điểm danh') || dbStatus.status.includes('Có mặt');

            if (hasAttended) {
                 document.getElementById('attendanceAvailable').classList.add('hidden');
                 document.getElementById('attendanceNotAvailable').classList.remove('hidden');
                 document.getElementById('attendanceNotAvailable').querySelector('h3').textContent = 'Bạn đã điểm danh môn Cơ sở dữ liệu.';
                 document.getElementById('attendanceNotAvailable').querySelector('p').textContent = 'Chờ lớp học tiếp theo.';
                 clearInterval(countdownInterval); // Dừng đồng hồ đếm ngược
            } else if (attendanceInfo.isOpen && attendanceInfo.closeTime) {
                document.getElementById('attendanceAvailable').querySelector('p').textContent = 'Giảng viên đã mở điểm danh cho môn Cơ sở dữ liệu';
                startCountdown(attendanceInfo.closeTime);
            } else if (attendanceInfo.isOpen && !attendanceInfo.closeTime) {
                document.getElementById('attendanceAvailable').querySelector('p').textContent = 'Giảng viên đã mở điểm danh cho môn Cơ sở dữ liệu';
                document.getElementById('attendance-closing-time').textContent = 'Thời gian đóng: Thủ công';
            } else {
                 clearInterval(countdownInterval);
                 document.getElementById('attendanceNotAvailable').querySelector('h3').textContent = 'Chưa có lớp điểm danh';
                 document.getElementById('attendanceNotAvailable').querySelector('p').textContent = 'Chờ giảng viên mở điểm danh';
            }
        }

        function doAttendance() {
            if (!attendanceInfo.isOpen) {
                alert('Điểm danh đã đóng. Vui lòng liên hệ giảng viên.');
                return;
            }

            const studentId = currentUser.id;
            updateAttendanceStatusInStorage(studentId, 'db', 'Đã điểm danh', 'bg-green-100 text-green-800', new Date().toLocaleTimeString('vi-VN'));

            alert('Điểm danh thành công! (Môn Cơ sở dữ liệu)');
            loadStudentAttendanceStatus();

            // Cập nhật ngay cho màn hình GV (nếu đang xem)
            if (document.getElementById('teacherAttendance').classList.contains('active')) {
                loadTeacherAttendanceList();
            }
        }

        function loadTeacherAttendanceList() {
            const currentStudents = getStoredUsers().filter(u => u.role === 'student');
            const listElement = document.getElementById('teacher-attendance-list');
            listElement.innerHTML = '';

            const attendanceStatus = JSON.parse(localStorage.getItem(STORAGE_KEY_ATTENDANCE) || '{}');
            let attendedCount = 0;

            currentStudents.forEach(student => {
                const statusInfo = attendanceStatus[student.id] && attendanceStatus[student.id]['db'] ? attendanceStatus[student.id]['db'] :
                    { status: 'Vắng', badge: 'bg-red-100 text-red-800', time: '-' };

                if (statusInfo.status.includes('Có mặt') || statusInfo.status.includes('Đã điểm danh')) {
                    attendedCount++;
                }

                const time = statusInfo.time || '-';
                const actionButton = statusInfo.status.includes('Vắng') || statusInfo.status.includes('Chưa') ?
                    `<button onclick="markPresent('${student.id}')" class="text-green-600 hover:underline">Điểm danh</button>` :
                    `<button onclick="markAbsent('${student.id}')" class="text-red-600 hover:underline">Vắng</button>`;

                const row = `
                    <tr class="border-b" data-id="${student.id}">
                        <td class="py-3 px-4">${student.id}</td>
                        <td class="py-3 px-4">${student.name}</td>
                        <td class="py-3 px-4 status-time">${time}</td>
                        <td class="py-3 px-4 status-badge">
                            <span class="${statusInfo.badge} px-3 py-1 rounded-full text-sm">${statusInfo.status}</span>
                        </td>
                        <td class="py-3 px-4 status-action">
                            ${actionButton}
                        </td>
                    </tr>
                `;
                listElement.innerHTML += row;
            });

            const closeTimeInput = document.getElementById('close-time');

            document.getElementById('startAttendanceBtn').classList.toggle('hidden', attendanceInfo.isOpen);
            document.getElementById('stopAttendanceBtn').classList.toggle('hidden', !attendanceInfo.isOpen);
            document.getElementById('attendanceActiveSection').classList.toggle('hidden', !attendanceInfo.isOpen);
            closeTimeInput.disabled = attendanceInfo.isOpen;

            updateTeacherStatsUI(currentStudents.length, attendedCount);

            if (attendanceInfo.isOpen && attendanceInfo.closeTime) {
                startCountdown(attendanceInfo.closeTime);
            } else {
                 clearInterval(countdownInterval);
                 document.getElementById('teacher-closing-countdown').textContent = attendanceInfo.isOpen ? 'Đóng thủ công' : '';
            }
        }

        function startTeacherAttendance() {
            const closeTimeInput = document.getElementById('close-time');
            const selectedCloseTime = closeTimeInput.value || null;

            attendanceInfo.isOpen = true;
            attendanceInfo.closeTime = selectedCloseTime;
            saveAttendanceInfo();

            loadTeacherAttendanceList();

            alert(`Đã mở điểm danh cho lớp Cơ sở dữ liệu. ${selectedCloseTime ? `Sẽ tự động đóng lúc ${selectedCloseTime}.` : 'Đóng thủ công.'}`);
        }

        function stopTeacherAttendance(isAutomatic = false) {
            clearInterval(countdownInterval);

            attendanceInfo.isOpen = false;
            attendanceInfo.closeTime = null; // Xóa thời gian đóng khi đóng
            saveAttendanceInfo();

            loadTeacherAttendanceList();

            document.getElementById('close-time').value = '';
            document.getElementById('close-time').disabled = false;

            alert(isAutomatic ? 'Hết thời gian. Điểm danh đã tự động đóng.' : 'Đã ngưng điểm danh thủ công.');
        }

        function markPresent(studentId) {
            updateAttendanceStatusInStorage(studentId, 'db', 'Có mặt (Manual)', 'bg-green-100 text-green-800', new Date().toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' (Manual)');
            loadTeacherAttendanceList();
        }

        function markAbsent(studentId) {
            updateAttendanceStatusInStorage(studentId, 'db', 'Vắng (Manual)', 'bg-red-100 text-red-800', '-');
            loadTeacherAttendanceList();
        }

        function updateAttendanceStatusInStorage(studentId, subject, status, badge, time) {
             let statusData = JSON.parse(localStorage.getItem(STORAGE_KEY_ATTENDANCE) || '{}');
             if (!statusData[studentId]) statusData[studentId] = {};
             statusData[studentId][subject] = { status, badge, time };
             localStorage.setItem(STORAGE_KEY_ATTENDANCE, JSON.stringify(statusData));
        }

        function updateTeacherStatsUI(total, attended) {
            document.getElementById('teacher-attended-count').textContent = attended;
            document.getElementById('teacher-absent-count').textContent = total - attended;
            document.getElementById('attendedCount').textContent = attended;
        }


        // LOGIC CHO TÀI LIỆU & BÀI TẬP

        // --- Render Views ---
        function renderTeacherDocuments() {
            const listElement = document.getElementById('document-list-teacher');
            listElement.innerHTML = '';
            const documents = getDocuments().filter(doc => doc.subject === 'web'); // Lọc theo môn học

            if (documents.length === 0) {
                listElement.innerHTML = `<li class="text-center py-4 text-gray-500">Chưa có tài liệu nào được thêm.</li>`;
                return;
            }

            documents.forEach(doc => {
                const icon = doc.isAssignment ? 'fa-file-word text-blue-500' : 'fa-file-pdf text-red-500';
                const row = `
                    <li class="flex items-center justify-between py-3" data-doc-id="${doc.id}">
                        <div>
                            <i class="fas ${icon} mr-2"></i>
                            <span class="font-medium">${doc.name}</span>
                            <p class="text-sm text-gray-500 ml-5">${doc.description}</p>
                        </div>
                        <div class="space-x-2">
                            <button onclick="openDocumentModal(${doc.id})" class="text-blue-600 hover:underline"><i class="fas fa-edit"></i> Sửa</button>
                            <button onclick="deleteDocument(${doc.id})" class="text-red-600 hover:underline"><i class="fas fa-trash"></i> Xóa</button>
                        </div>
                    </li>
                `;
                listElement.innerHTML += row;
            });
        }

        function renderStudentDocuments() {
            const listElement = document.getElementById('document-list-student');
            listElement.innerHTML = '';
            const documents = getDocuments().filter(doc => doc.subject === 'web');

            if (documents.length === 0) {
                listElement.innerHTML = `<li class="text-center py-4 text-gray-500">Giảng viên chưa đăng tài liệu nào.</li>`;
                return;
            }

            documents.forEach(doc => {
                let actionHtml;
                const userSubmission = doc.submissions.find(sub => sub.studentId === currentUser.id);

                if (doc.isAssignment) {
                    if (userSubmission) {
                        actionHtml = `
                            <div>
                                <p class="text-sm text-green-600 font-semibold" id="assignment-status-${doc.id}">
                                    <i class="fas fa-check-circle mr-1"></i>Đã nộp: ${userSubmission.fileName}
                                </p>
                                <p class="text-xs text-gray-500 ml-5">Ghi chú: ${userSubmission.note}</p>
                            </div>
                        `;
                    } else {
                        actionHtml = `
                            <button onclick="openSubmissionModal(${doc.id})" class="bg-yellow-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-yellow-600">
                                <i class="fas fa-upload mr-1"></i>Nộp bài
                            </button>`;
                    }
                } else {
                    actionHtml = `<button onclick="downloadFile('${doc.name}')" class="text-blue-600 hover:underline"><i class="fas fa-download mr-1"></i>Tải xuống</button>`;
                }

                const icon = doc.isAssignment ? 'fa-file-word text-blue-500' : 'fa-file-pdf text-red-500';
                const row = `
                    <li class="flex items-center justify-between py-3">
                        <div>
                            <i class="fas ${icon} mr-2"></i>
                            <span class="font-medium">${doc.name}</span>
                            <p class="text-sm text-gray-500 ml-5">${doc.description}</p>
                        </div>
                        ${actionHtml}
                    </li>
                `;
                listElement.innerHTML += row;
            });
        }

        // --- Teacher Document Management ---
        function openDocumentModal(docId = null) {
            const form = document.getElementById('documentForm');
            form.reset();
            const modalTitle = document.getElementById('documentModalTitle');
            const submitBtn = document.getElementById('doc-submit-btn');

            if (docId) { // Chế độ sửa
                const documents = getDocuments();
                const doc = documents.find(d => d.id === docId);
                if (!doc) return;

                modalTitle.innerHTML = `<i class="fas fa-edit mr-2"></i>Sửa tài liệu/Bài tập`;
                submitBtn.innerHTML = `<i class="fas fa-save mr-2"></i>Lưu thay đổi`;
                document.getElementById('doc-id').value = doc.id;
                document.getElementById('doc-name').value = doc.name;
                document.getElementById('doc-description').value = doc.description;
            } else { // Chế độ thêm mới
                modalTitle.innerHTML = `<i class="fas fa-plus mr-2"></i>Thêm tài liệu/Bài tập mới`;
                submitBtn.innerHTML = `<i class="fas fa-plus mr-2"></i>Thêm mới`;
                document.getElementById('doc-id').value = '';
            }

            document.getElementById('documentModal').classList.remove('hidden');
        }

        function closeDocumentModal() {
            document.getElementById('documentModal').classList.add('hidden');
        }

        function handleSaveDocument(event) {
            event.preventDefault();
            const id = document.getElementById('doc-id').value;
            const name = document.getElementById('doc-name').value;
            const description = document.getElementById('doc-description').value;
            const fileInput = document.getElementById('doc-file').files[0];

            let documents = getDocuments();
            const isAssignment = name.toLowerCase().includes('bài tập') || name.toLowerCase().includes('deadline');

            if (id) { // Cập nhật
                const docIndex = documents.findIndex(d => d.id == id);
                if (docIndex > -1) {
                    documents[docIndex].name = name;
                    documents[docIndex].description = description;
                    documents[docIndex].isAssignment = isAssignment;
                }
            } else { // Thêm mới
                const newDoc = {
                    id: Date.now(),
                    name: name,
                    description: description,
                    subject: 'web', // Gán cứng môn học cho đơn giản
                    isAssignment: isAssignment,
                    submissions: []
                };
                documents.push(newDoc);
            }

            saveDocuments(documents);
            alert(id ? 'Cập nhật tài liệu thành công!' : 'Thêm tài liệu mới thành công!');
            closeDocumentModal();
            renderTeacherDocuments();
        }

        function deleteDocument(docId) {
            if (confirm(`Bạn có chắc chắn muốn xóa tài liệu này không?`)) {
                let documents = getDocuments();
                documents = documents.filter(d => d.id !== docId);
                saveDocuments(documents);
                alert(`Đã xóa tài liệu.`);
                renderTeacherDocuments();
            }
        }

        // --- Student Assignment Submission ---
        function openSubmissionModal(docId) {
            document.getElementById('submissionForm').reset();
            document.getElementById('submission-doc-id').value = docId;
            document.getElementById('submissionModal').classList.remove('hidden');
        }

        function closeSubmissionModal() {
            document.getElementById('submissionModal').classList.add('hidden');
        }

        function handleSubmitAssignment(event) {
            event.preventDefault();
            const docId = document.getElementById('submission-doc-id').value;
            const fileName = document.getElementById('submission-name').value;
            const note = document.getElementById('submission-note').value;

            let documents = getDocuments();
            const docIndex = documents.findIndex(d => d.id == docId);

            if (docIndex > -1) {
                const newSubmission = {
                    studentId: currentUser.id,
                    studentName: currentUser.name,
                    fileName: fileName,
                    note: note,
                    submittedAt: new Date().toLocaleString('vi-VN')
                };

                documents[docIndex].submissions = documents[docIndex].submissions.filter(s => s.studentId !== currentUser.id);
                documents[docIndex].submissions.push(newSubmission);

                saveDocuments(documents);
                alert('Nộp bài thành công!');
                closeSubmissionModal();
                renderStudentDocuments();
            } else {
                alert('Lỗi: Không tìm thấy bài tập để nộp.');
            }
        }

        function downloadFile(fileName) {
            alert(`Tải xuống thành công file: "${fileName}"`);
        }


        function exportAttendance() {
            alert("Mô phỏng: Đang xuất thống kê điểm danh ra file Excel/PDF.");
        }

        // *** 🚀 KHỞI TẠO ***

        document.addEventListener('DOMContentLoaded', () => {
            getStoredUsers();
            getDocuments(); // Khởi tạo dữ liệu tài liệu mẫu

            const storedUser = JSON.parse(localStorage.getItem('currentUser'));
            if (storedUser) {
                const users = getStoredUsers();
                currentUser = users.find(u => u.id === storedUser.id);
                if (currentUser) {
                    loginSuccess(currentUser);
                } else {
                    logout();
                }
            } else {
                document.getElementById('landingPage').classList.remove('hidden');
                document.getElementById('dashboard').classList.add('hidden');
            }
        });
