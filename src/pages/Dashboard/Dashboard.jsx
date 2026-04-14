import React, { useState, useEffect } from 'react';
// استيراد الـ instance الذي قمت بإنشائه (تأكد من صحة المسار لملفك)
import api from '../../api/api'; 
import { 
  FiUsers, FiShield, FiLogOut, FiClock, 
  FiEdit, FiTrash2, FiAlertTriangle, FiUploadCloud, FiCheckCircle, FiXCircle, 
  FiLock, FiMail, FiUserPlus, FiLayers, FiSearch 
} from 'react-icons/fi';
import './dashboard.scss';

import logoImg from '../../assets/logo.png'; 
import mj from '../../assets/m.webp'
const Dashboard = () => {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]); 
    const [showManagerForm, setShowManagerForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
  const IMAGE_BASE_URL = "http://localhost:8000/storage/";

    // --- استخراج بيانات الصلاحيات من التخزين المحلي ---
    const isCurrentUserHR = localStorage.getItem('is_hr') === '1';
    const currentUserDeptId = localStorage.getItem('department_id'); 

    const [empData, setEmpData] = useState({ 
        name: '', 
        job_title: '', 
        department_id: isCurrentUserHR ? '' : currentUserDeptId, 
        start_time: '', 
        end_time: '', 
        image: null 
    });
    
    const [managerData, setManagerData] = useState({ name: '', email: '', password: '', is_hr: false, department_id: '' });
    const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
    const [editModal, setEditModal] = useState({ show: false, data: null });
    const [statusModal, setStatusModal] = useState({ show: false, type: 'success', message: '' });

    useEffect(() => { 
        fetchEmployees(); 
        fetchDepartments();
    }, []);

    const fetchEmployees = async () => {
        try {
            // استخدام المسار المختصر بفضل baseURL
            const res = await api.get('/employees');
            setEmployees(res.data);
            console.log(res.data)
        } catch (err) { console.error("Error fetching", err); }
    };

    const fetchDepartments = async () => {
        try {
            const res = await api.get('/departments');
            setDepartments(res.data);
        } catch (err) { console.error("Error fetching departments", err); }
    };

    const showStatus = (type, message) => {
        setStatusModal({ show: true, type, message });
        setTimeout(() => setStatusModal({ show: false, type: 'success', message: '' }), 3000);
    };

    const handleLogout = async () => {
        try {
            // سيتم إرسال التوكن تلقائياً من الـ interceptor
            await api.post('/logout');
        } catch (err) {
            console.error("Logout request failed", err);
        } finally {
            localStorage.clear();
            window.location.href = '/';
        }
    };

    const filteredEmployees = employees.filter(emp => {
        const searchTermLower = searchTerm.toLowerCase();
        const matchesName = emp.name?.toLowerCase().includes(searchTermLower);
        const matchesJob = emp.job_title?.toLowerCase().includes(searchTermLower);
        const matchesDeptName = emp.department?.name?.toLowerCase().includes(searchTermLower);
        const matchesSearch = matchesName || matchesJob || matchesDeptName;
        const matchesDeptPermission = isCurrentUserHR ? true : emp.department_id == currentUserDeptId;

        return matchesSearch && matchesDeptPermission;
    });

    const handleAddEmployee = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        const finalDeptId = isCurrentUserHR ? empData.department_id : currentUserDeptId;

        Object.keys(empData).forEach(key => {
            if (key === 'department_id') {
                formData.append(key, finalDeptId);
            } else if (empData[key] !== null) {
                formData.append(key, empData[key]);
            }
        });
        
        try {
            // إرسال نوع المحتوى فقط، الـ Authorization مضاف مسبقاً
            await api.post('/employees', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchEmployees();
            setEmpData({ name: '', job_title: '', department_id: isCurrentUserHR ? '' : currentUserDeptId, start_time: '', end_time: '', image: null });
            showStatus('success', 'تمت إضافة الموظف بنجاح ✨');
        } catch (err) { 
            showStatus('error', 'حدث خطأ أثناء إضافة الموظف');
        }
    };

    const handleCreateManager = async (e) => {
        e.preventDefault();
        if(!isCurrentUserHR) return;
        try {
            const payload = { ...managerData, department_id: managerData.is_hr ? null : managerData.department_id };
            await api.post('/create-manager', payload);
            setManagerData({ name: '', email: '', password: '', is_hr: false, department_id: '' });
            showStatus('success', 'تم إنشاء حساب المدير بنجاح ✅');
        } catch (err) {
            showStatus('error', err.response?.data?.message || 'فشل إنشاء حساب المدير');
        }
    };

    const openEditModal = (emp) => {
        setEditModal({ show: true, data: { ...emp, image: null } });
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('_method', 'post'); 
        Object.keys(editModal.data).forEach(key => {
            if (editModal.data[key] !== null && key !== 'department') {
                formData.append(key, editModal.data[key]);
            }
        });

        try {
            await api.post(`/employees/${editModal.data.id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchEmployees();
            setEditModal({ show: false, data: null });
            showStatus('success', 'تم تحديث البيانات بنجاح');
        } catch (err) { showStatus('error', 'فشل تحديث البيانات'); }
    };

    const confirmDelete = async () => {
        try {
            await api.delete(`/employees/${deleteModal.id}`);
            setEmployees(employees.filter(e => e.id !== deleteModal.id));
            setDeleteModal({ show: false, id: null });
            showStatus('success', 'تم حذف الموظف بنجاح');
        } catch (err) { showStatus('error', 'فشل عملية الحذف'); }
    };

    return (
        <div className="world-class-dashboard">
            
            {/* --- Modals Section --- */}
            {statusModal.show && (
                <div className="custom-modal-overlay">
                    <div className={`modal-container status-card ${statusModal.type}`}>
                        {statusModal.type === 'success' ? <FiCheckCircle className="status-icon" /> : <FiXCircle className="status-icon" />}
                        <h3>{statusModal.type === 'success' ? 'تمت العملية' : 'خطأ!'}</h3>
                        <p>{statusModal.message}</p>
                    </div>
                </div>
            )}

            {deleteModal.show && (
                <div className="custom-modal-overlay">
                    <div className="modal-container delete-card">
                        <FiAlertTriangle className="warning-icon" />
                        <h3>تأكيد الحذف</h3>
                        <p>هل أنت متأكد من رغبتك في حذف هذا الموظف؟</p>
                        <div className="modal-buttons">
                            <button className="btn-cancel" onClick={() => setDeleteModal({ show: false, id: null })}>إلغاء</button>
                            <button className="btn-confirm-delete" onClick={confirmDelete}>تأكيد الحذف</button>
                        </div>
                    </div>
                </div>
            )}

            {editModal.show && (
                <div className="custom-modal-overlay">
                    <div className="modal-container edit-card">
                        <h3>تعديل بيانات الموظف</h3>
                        <form onSubmit={handleUpdateEmployee} className="modal-form">
                            <div className="input-group">
                                <label>الاسم الكامل</label>
                                <input type="text" value={editModal.data.name} onChange={e => setEditModal({ ...editModal, data: { ...editModal.data, name: e.target.value } })} required />
                            </div>
                            <div className="input-group">
                                <label>المسمى الوظيفي</label>
                                <input type="text" value={editModal.data.job_title} onChange={e => setEditModal({ ...editModal, data: { ...editModal.data, job_title: e.target.value } })} required />
                            </div>
                            <div className="input-group">
                                <label>القسم</label>
                                <select 
                                    value={editModal.data.department_id} 
                                    onChange={e => setEditModal({ ...editModal, data: { ...editModal.data, department_id: e.target.value } })} 
                                    required
                                    disabled={!isCurrentUserHR}
                                >
                                    <option value="">اختر القسم</option>
                                    {departments.map(dept => (
                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="time-row">
                                <div className="input-group">
                                    <label>بداية الدوام</label>
                                    <input type="time" value={editModal.data.start_time} onChange={e => setEditModal({ ...editModal, data: { ...editModal.data, start_time: e.target.value } })} required />
                                </div>
                                <div className="input-group">
                                    <label>نهاية الدوام</label>
                                    <input type="time" value={editModal.data.end_time} onChange={e => setEditModal({ ...editModal, data: { ...editModal.data, end_time: e.target.value } })} required />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="upload-label">
                                    <FiUploadCloud /> {editModal.data.image ? "تم اختيار صورة" : "تحديث الصورة"}
                                    <input type="file" hidden onChange={e => setEditModal({ ...editModal, data: { ...editModal.data, image: e.target.files[0] } })} />
                                </label>
                            </div>
                            <div className="modal-buttons">
                                <button type="button" className="btn-cancel" onClick={() => setEditModal({ show: false, data: null })}>إلغاء</button>
                                <button type="submit" className="btn-save">حفظ التعديلات</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- Navbar --- */}
            <nav className="app-navbar">
                <div className="brand-section">
                    <div className="logo-container">
                        <img src={logoImg} alt="Logo" />
                    </div>
                </div>
                <div className="nav-links">
                    <button className={!showManagerForm ? 'nav-item active' : 'nav-item'} onClick={() => setShowManagerForm(false)}>
                        <FiUsers /> الموظفين
                    </button>
                    {isCurrentUserHR && (
                        <button className={showManagerForm ? 'nav-item active' : 'nav-item'} onClick={() => setShowManagerForm(true)}>
                            <FiShield /> إضافة مدير
                        </button>
                    )}
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <FiLogOut /> تسجيل الخروج
                </button>
            </nav>

            <main className="main-content">
                <header className="content-header">
                    <div className="header-title-area">
                        <h1>{showManagerForm ? 'إدارة الصلاحيات' : 'لوحة التحكم'}</h1>
                        <p>{showManagerForm ? 'إنشاء حسابات مديرين جدد للنظام.' : 'إدارة فريق العمل، أوقات الدوام، والصلاحيات.'}</p>
                    </div>
                </header>

                {!showManagerForm && (
                    <section className="search-container">
                        <div className="search-wrapper">
                            <FiSearch className="search-icon" />
                            <input 
                                type="text" 
                                placeholder="بحث بالاسم، الوظيفة، أو القسم..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                            <span className="search-stats">
                                {filteredEmployees.length} موظف
                            </span>
                        </div>
                    </section>
                )}

                <div className="dashboard-body">
                    {showManagerForm ? (
                        isCurrentUserHR ? (
                            <section className="dashboard-card manager-creation-section">
                                <h2><FiUserPlus /> إضافة مدير جديد</h2>
                                <form onSubmit={handleCreateManager} className="modern-form">
                                    <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                                        <div className="form-group">
                                            <label>اسم المدير</label>
                                            <input type="text" value={managerData.name} onChange={e => setManagerData({...managerData, name: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>البريد الإلكتروني</label>
                                            <input type="email" value={managerData.email} onChange={e => setManagerData({...managerData, email: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>كلمة المرور</label>
                                            <input type="password" value={managerData.password} onChange={e => setManagerData({...managerData, password: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>نوع الصلاحية</label>
                                            <select value={managerData.is_hr} onChange={e => setManagerData({...managerData, is_hr: e.target.value === 'true'})}>
                                                <option value="false">مدير قسم</option>
                                                <option value="true">HR (صلاحية كاملة)</option>
                                            </select>
                                        </div>
                                        {!managerData.is_hr && (
                                            <div className="form-group">
                                                <label>القسم التابع له</label>
                                                <select value={managerData.department_id} onChange={e => setManagerData({...managerData, department_id: e.target.value})} required>
                                                    <option value="">اختر القسم</option>
                                                    {departments.map(dept => (
                                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                        <button type="submit" className="submit-btn manager-btn" style={{ gridColumn: '1 / -1' }}>إنشاء الحساب</button>
                                    </div>
                                </form>
                            </section>
                        ) : null
                    ) : (
                        <>
                            <section className="dashboard-card">
                                <form onSubmit={handleAddEmployee} className="modern-form">
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>الاسم</label>
                                            <input type="text" value={empData.name} onChange={e => setEmpData({...empData, name: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>الوظيفة</label>
                                            <input type="text" value={empData.job_title} onChange={e => setEmpData({...empData, job_title: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>القسم</label>
                                            <select 
                                                value={isCurrentUserHR ? empData.department_id : currentUserDeptId} 
                                                onChange={e => setEmpData({...empData, department_id: e.target.value})} 
                                                required 
                                                disabled={!isCurrentUserHR}
                                            >
                                                {isCurrentUserHR ? (
                                                    <>
                                                        <option value="">اختر القسم</option>
                                                        {departments.map(dept => (
                                                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                                                        ))}
                                                    </>
                                                ) : (
                                                    departments.filter(d => d.id == currentUserDeptId).map(dept => (
                                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                                    ))
                                                )}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>بدء</label>
                                            <input type="time" value={empData.start_time} onChange={e => setEmpData({...empData, start_time: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>انتهاء</label>
                                            <input type="time" value={empData.end_time} onChange={e => setEmpData({...empData, end_time: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>الصورة</label>
                                            <label className="file-input-label">
                                                <FiUploadCloud /> {empData.image ? "تم الاختيار" : "اختر صورة"}
                                                <input type="file" hidden onChange={e => setEmpData({...empData, image: e.target.files[0]})} />
                                            </label>
                                        </div>
                                        <button type="submit" className="submit-btn">اضافة موظف</button>
                                    </div>
                                </form>
                            </section>

                            <div className="modern-grid">
                                {filteredEmployees.length > 0 ? (
                                    filteredEmployees.map((emp) => (
                                        <div className="modern-emp-card" key={emp.id}>
                                            <div className="card-media">
                                                {/* استخدام رابط مباشر للتخزين فقط لعرض الصورة */}
                                                <img src={emp.image ? `${IMAGE_BASE_URL}${emp.image}` : 'https://via.placeholder.com/150'} alt={emp.name} />
                                            </div>
                                            <div className="card-content">
                                                <h4>{emp.name}</h4>
                                                <span className="emp-job-badge">{emp.job_title}</span>
                                                <div style={{fontSize: '0.85rem', color: '#8d99ae', marginBottom: '8px'}}>
                                                    <FiLayers style={{verticalAlign: 'middle'}}/> {emp.department?.name}
                                                </div>
                                                <div className="emp-schedule">
                                                    <FiClock /> {emp.start_time?.substring(0,5)} - {emp.end_time?.substring(0,5)}
                                                </div>
                                            </div>
                                            <div className="card-actions">
                                                <button className="card-action-btn edit" onClick={() => openEditModal(emp)}><FiEdit /> تعديل</button>
                                                <button className="card-action-btn delete-btn" onClick={() => setDeleteModal({ show: true, id: emp.id })}><FiTrash2 /> حذف</button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-results">لا يوجد نتائج تطابق بحثك...</div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;