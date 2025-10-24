import './style.css'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function loadDashboard() {
  try {
    const [studentsResult, coursesResult, announcementsResult] = await Promise.all([
      supabase.from('students').select('*'),
      supabase.from('courses').select('*'),
      supabase.from('announcements').select('*').order('created_at', { ascending: false })
    ])

    const students = studentsResult.data || []
    const courses = coursesResult.data || []
    const announcements = announcementsResult.data || []

    document.getElementById('totalStudents').textContent = students.length
    document.getElementById('totalCourses').textContent = courses.length
    document.getElementById('totalAnnouncements').textContent = announcements.length

    const avgGPA = students.length > 0
      ? (students.reduce((sum, s) => sum + parseFloat(s.gpa || 0), 0) / students.length).toFixed(2)
      : '0.00'
    document.getElementById('avgGPA').textContent = avgGPA

    const dashboardAnnouncementsEl = document.getElementById('dashboardAnnouncements')
    dashboardAnnouncementsEl.innerHTML = announcements.slice(0, 3).map(ann => `
      <div class="announcement-card ${ann.category}">
        <div class="announcement-header">
          <h4 class="announcement-title">${ann.title}</h4>
        </div>
        <div class="announcement-meta">
          <span>${new Date(ann.created_at).toLocaleDateString()}</span>
          <span>•</span>
          <span>${ann.posted_by}</span>
          <span>•</span>
          <span class="badge badge-${ann.category === 'academic' ? 'primary' : ann.category === 'events' ? 'success' : 'warning'}">${ann.category}</span>
        </div>
        <p class="announcement-content">${ann.content}</p>
      </div>
    `).join('')
  } catch (error) {
    console.error('Error loading dashboard:', error)
  }
}

async function loadStudents() {
  try {
    const { data: students, error } = await supabase
      .from('students')
      .select('*')
      .order('name', { ascending: true })

    if (error) throw error

    const studentsGrid = document.getElementById('studentsGrid')
    studentsGrid.innerHTML = students.map(student => {
      const initials = student.name.split(' ').map(n => n[0]).join('').toUpperCase()
      return `
        <div class="student-card">
          <div class="card-header">
            <div class="avatar">${initials}</div>
            <div>
              <div class="card-title">${student.name}</div>
              <div class="card-subtitle">${student.student_id}</div>
            </div>
          </div>
          <div class="card-content">
            <div class="card-row">
              <span class="card-label">Email</span>
              <span class="card-value">${student.email}</span>
            </div>
            <div class="card-row">
              <span class="card-label">Department</span>
              <span class="card-value">${student.department}</span>
            </div>
            <div class="card-row">
              <span class="card-label">Year</span>
              <span class="card-value">Year ${student.year}</span>
            </div>
            <div class="card-row">
              <span class="card-label">GPA</span>
              <span class="card-value">${student.gpa}</span>
            </div>
          </div>
        </div>
      `
    }).join('')
  } catch (error) {
    console.error('Error loading students:', error)
  }
}

async function loadCourses() {
  try {
    const { data: courses, error } = await supabase
      .from('courses')
      .select('*')
      .order('course_code', { ascending: true })

    if (error) throw error

    const coursesGrid = document.getElementById('coursesGrid')
    coursesGrid.innerHTML = courses.map(course => `
      <div class="course-card">
        <div class="card-header">
          <div>
            <div class="card-title">${course.course_code}</div>
            <div class="card-subtitle">${course.course_name}</div>
          </div>
        </div>
        <div class="card-content">
          <div class="card-row">
            <span class="card-label">Department</span>
            <span class="card-value">${course.department}</span>
          </div>
          <div class="card-row">
            <span class="card-label">Credits</span>
            <span class="card-value">${course.credits} credits</span>
          </div>
          <div class="card-row">
            <span class="card-label">Instructor</span>
            <span class="card-value">${course.instructor}</span>
          </div>
        </div>
      </div>
    `).join('')
  } catch (error) {
    console.error('Error loading courses:', error)
  }
}

async function loadAnnouncements() {
  try {
    const { data: announcements, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    const announcementsGrid = document.getElementById('announcementsGrid')
    announcementsGrid.innerHTML = announcements.map(ann => `
      <div class="announcement-card ${ann.category}">
        <div class="announcement-header">
          <h4 class="announcement-title">${ann.title}</h4>
        </div>
        <div class="announcement-meta">
          <span>${new Date(ann.created_at).toLocaleDateString()}</span>
          <span>•</span>
          <span>${ann.posted_by}</span>
          <span>•</span>
          <span class="badge badge-${ann.category === 'academic' ? 'primary' : ann.category === 'events' ? 'success' : 'warning'}">${ann.category}</span>
        </div>
        <p class="announcement-content">${ann.content}</p>
      </div>
    `).join('')
  } catch (error) {
    console.error('Error loading announcements:', error)
  }
}

function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn')
  const sections = document.querySelectorAll('.section')

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSection = btn.dataset.section

      navButtons.forEach(b => b.classList.remove('active'))
      btn.classList.add('active')

      sections.forEach(section => {
        section.classList.remove('active')
        if (section.id === targetSection) {
          section.classList.add('active')
        }
      })

      switch(targetSection) {
        case 'dashboard':
          loadDashboard()
          break
        case 'students':
          loadStudents()
          break
        case 'courses':
          loadCourses()
          break
        case 'announcements':
          loadAnnouncements()
          break
      }
    })
  })
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation()
  loadDashboard()
})
