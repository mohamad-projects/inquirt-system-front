import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiClock, FiSearch, FiUser, FiInfo, FiLayers } from "react-icons/fi";
import "./inquiry.scss";
import api from '../../api/api'
const Inquiry = () => {
  const [data, setData] = useState({ employees: [], current_time: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const IMAGE_BASE_URL = "http://localhost:8000/storage/";

  const fetchInquiry = async () => {
    try {
const res = await api.get("/inquiry");      // تأمين البيانات في حال كانت الـ API تعيد null
      setData({
        employees: res.data.employees || [],
        current_time: res.data.current_time || "--:--",
      });
      setLoading(false);
    } catch (err) {
      console.error("خطأ في جلب البيانات", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiry();
    const interval = setInterval(fetchInquiry, 600000);
    return () => clearInterval(interval);
  }, []);

  // البحث المطور ليشمل (الاسم، الوظيفة، والقسم)
  const filteredEmployees = (data.employees || []).filter(
    (emp) =>
      emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.job_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) return <div className="loader">جاري التحميل...</div>;

  return (
    <div className="inquiry-container">
      <header className="inquiry-header">
        <div className="header-content">
          <h1>
            <FiUser /> استعلام الموظفين المتواجدين
          </h1>
          <div className="time-badge">
            <FiClock /> الوقت الآن: {data.current_time}
          </div>
        </div>

        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="ابحث بالاسم، المسمى، أو القسم..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="stats-bar">
        <span>
          عدد المتواجدين حالياً: <strong>{filteredEmployees.length}</strong>{" "}
          موظف
        </span>
      </div>

      <div className="inquiry-grid">
        {filteredEmployees.length > 0 ? (
          filteredEmployees.map((emp) => (
            <div className="employee-status-card" key={emp.id}>
              <div className="card-image">
                <img
                  src={
                    emp.image
                      ? `${IMAGE_BASE_URL}${emp.image}`
                      : "https://via.placeholder.com/150"
                  }
                  alt={emp.name}
                />
                <div className="status-indicator online"></div>
              </div>

              <div className="card-info">
                <h3>{emp.name}</h3>
                <p className="job-title">{emp.job_title}</p>

                {/* إضافة القسم هنا */}
                <div className="dept-info">
                  <FiLayers /> <span>{emp.department?.name || "بدون قسم"}</span>
                </div>

                <div className="shift-details">
                  <span className="label">فترة الدوام:</span>
                  <span className="value">
                    {emp.start_time?.substring(0, 5)} -{" "}
                    {emp.end_time?.substring(0, 5)}
                  </span>
                </div>
              </div>

              <div className="card-footer">
                <span className="active-tag">متواجد الآن</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <FiInfo size={40} />
            <p>لا يوجد موظفين متواجدين يطابقون بحثك.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inquiry;
