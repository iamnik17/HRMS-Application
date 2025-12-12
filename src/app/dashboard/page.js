'use client';
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button } from 'react-bootstrap';
import { useAuth } from '@/lib/auth';
import { dashboardAPI, taskAPI, timeTrackingAPI } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import '../globals.css'
import '../all-min.css'
import '../simplebar.css'
import '@fortawesome/fontawesome-free/css/all.min.css';
import Header from '@/components/Header';
import Image from 'next/image';
import Link from 'next/link';
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const applicantsData = [
  {
    name: 'Sophia Hall',
    role: 'Front-End Developer',
    avatar: '/assets/images/avatar/avatar1.webp',
    status: 'Pending',
  },
  {
    name: 'Emma Smith',
    role: 'Back-End Developer',
    avatar: '/assets/images/avatar/avatar2.webp',
    status: 'Approved',
  },
  {
    name: 'Olivia Clark',
    role: 'UI/UX Designer',
    avatar: '/assets/images/avatar/avatar3.webp',
    status: 'Rejected',
  },
  {
    name: 'Ava Lewis',
    role: 'Web Designer',
    avatar: '/assets/images/avatar/avatar4.webp',
    status: 'Pending',
  },
  {
    name: 'Isabella Walker',
    role: 'Full-Stack Developer',
    avatar: '/assets/images/avatar/avatar5.webp',
    status: 'Approved',
  },
];

const statusClasses = {
  Pending: 'btn-outline-light',
  Approved: 'btn-subtle-primary',
  Rejected: 'btn-subtle-secondary',
};
export default function DashboardPage() {
  const { user } = useAuth();
   const [chartData] = useState({
    series: [44, 33, 23], // Example values
    options: {
      chart: {
        type: 'donut',
      },
      labels: ['Engineers', 'Managers', 'HR'],
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: 'bottom'
            }
          }
        }
      ],
      legend: {
        position: 'right',
        offsetY: 0,
        height: 230,
      }
    }
  });
  const [dashboardData, setDashboardData] = useState(null);
  const [myTasks, setMyTasks] = useState([]);
  const [activeTimer, setActiveTimer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applicants, setApplicants] = useState(applicantsData);

  const handleStatusChange = (index, newStatus) => {
    const updatedApplicants = [...applicants];
    updatedApplicants[index].status = newStatus;
    setApplicants(updatedApplicants);
  };
  useEffect(() => {
    if (user) {
      fetchDashboardData();
      fetchMyTasks();
      fetchActiveTimer();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const response = ['admin', 'super_admin', 'hr'].includes(user?.role)
        ? await dashboardAPI.getAdminDashboard()
        : await dashboardAPI.getEmployeeDashboard();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const fetchMyTasks = async () => {
    try {
      const response = await taskAPI.getMyTasks();
      setMyTasks(response.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchActiveTimer = async () => {
    try {
      const response = await timeTrackingAPI.getActiveTimer();
      setActiveTimer(response.data.data);
    } catch (error) {
      console.error('Error fetching timer:', error);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = async (taskId) => {
    try {
      await timeTrackingAPI.startTimer({ taskId, description: 'Working on task' });
      fetchActiveTimer();
    } catch (error) {
      console.error('Error starting timer:', error);
    }
  };

  const stopTimer = async () => {
    try {
      await timeTrackingAPI.stopTimer();
      fetchActiveTimer();
    } catch (error) {
      console.error('Error stopping timer:', error);
    }
  };


  const [year, setYear] = useState('2024');

  // Example data: percentages for each pay category (must sum ≤ 100 ideally)
  const series = [15, 8, 20, 11, 28, 18];

  const options = {
    chart: {
      type: 'donut',
      toolbar: { show: false },
    },
    labels: ['Salary', 'Bonus', 'Commission', 'Overtime', 'Reimbursement', 'Benefits'],
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: true,
    },
    colors: ['#dc3545', '#28a745', '#17a2b8', '#6c757d', '#007bff', '#ffc107'],
    tooltip: {
      y: {
        formatter: (val) => `${val}%`,
      },
    },
  };
  if (loading) return <div>Loading...</div>;

  return (
    <ProtectedRoute>
      <Header/>
      <Head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"></link>
       <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@flaticon/flaticon-uicons/css/all/all.css"
        />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.min.css" integrity="sha512-2SwdPD6INVrV/lHTZbO2nodKhrnDdJK9/kg2XD1r9uGqPo1cUbujc+IYdlYdEErWNu69gVcYgdxlmVmzTWnetw==" crossorigin="anonymous" referrerpolicy="no-referrer" />
      </Head>
      <Sidebar />
      
      <div style={{ marginLeft: '250px' }} className="app-wrapper">
        <Container>
        <h2>Dashboard</h2>
        
        {/* Admin Dashboard */}
        {['admin', 'super_admin', 'hr'].includes(user?.role) && dashboardData && (
          <div className="col-xxl-9">
            <div className="row">
              <div className="col-6 col-md-4 col-lg">
                <div className="card bg-secondary bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-secondary shadow-secondary rounded-circle text-white mb-3">
                      <i className="fi fi-sr-users"></i>
                    </div>
                    <h3>{dashboardData.totalEmployees || 1206}</h3>
                    <h6 className="mb-0">Total Employee</h6>
                    <small className="fw-medium">
                      <span className="text-success">
                        <i className="fi fi-rr-arrow-small-up scale-3x"></i> +5%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg">
                <div className="card bg-info bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-info shadow-info rounded-circle text-white mb-3">
                      <i className="fi fi-sr-user-add"></i>
                    </div>
                    <h3>218</h3>
                    <h6 className="mb-0">New Employee</h6>
                    <small className="fw-medium">
                      <span className="text-success">
                        <i className="fi fi-rr-arrow-small-up scale-3x"></i> +3.2%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg">
                <div className="card bg-secondary bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-warning shadow-warning rounded-circle text-white mb-3">
                      <i className="fi fi-sr-delete-user"></i>
                    </div>
                    <h3>{dashboardData.pendingLeaves || 126}</h3>
                    <h6 className="mb-0">On Leave</h6>
                    <small className="fw-medium">
                      <span className="text-danger">
                        <i className="fi fi-rr-arrow-small-down scale-3x"></i> -2%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-6 col-lg">
                <div className="card bg-success bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-success shadow-success rounded-circle text-white mb-3">
                      <i className="fi fi-sr-shopping-bag"></i>
                    </div>
                    <h3>776</h3>
                    <h6 className="mb-0">Job Applicants</h6>
                    <small className="fw-medium">
                      <span className="text-success">
                        <i className="fi fi-rr-arrow-small-down scale-3x"></i> +8%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg">
                <div className="card bg-danger bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-danger shadow-danger rounded-circle text-white mb-3">
                      <i className="fi fi-sr-clock-three"></i>
                    </div>
                    <h3>1017</h3>
                    <h6 className="mb-0">Over Time</h6>
                    <small className="fw-medium">
                      <span className="text-danger">
                        <i className="fi fi-rr-arrow-small-down scale-3x"></i> -8%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Employee Dashboard */}
        {user?.role === 'employee' && dashboardData && (
          <main className=''>
          <div className='row'>
            <div className="col-xxl-9">
            <div className="row">
              <div className="col-6 col-md-4 col-lg">
                <div className="card bg-secondary bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-secondary shadow-secondary rounded-circle text-white mb-3">
                      <i className="fi fi-sr-users"></i>
                    </div>
                    <h3>{dashboardData.totalEmployees || 1206}</h3>
                    <h6 className="mb-0">Total Employee</h6>
                    <small className="fw-medium">
                      <span className="text-success">
                        <i className="fi fi-rr-arrow-small-up scale-3x"></i> +5%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg">
                <div className="card bg-info bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-info shadow-info rounded-circle text-white mb-3">
                      <i className="fi fi-sr-user-add"></i>
                    </div>
                    <h3>218</h3>
                    <h6 className="mb-0">New Employee</h6>
                    <small className="fw-medium">
                      <span className="text-success">
                        <i className="fi fi-rr-arrow-small-up scale-3x"></i> +3.2%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg">
                <div className="card bg-secondary bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-warning shadow-warning rounded-circle text-white mb-3">
                      <i className="fi fi-sr-delete-user"></i>
                    </div>
                    <h3>{dashboardData.pendingLeaves || 126}</h3>
                    <h6 className="mb-0">On Leave</h6>
                    <small className="fw-medium">
                      <span className="text-danger">
                        <i className="fi fi-rr-arrow-small-down scale-3x"></i> -2%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-6 col-lg">
                <div className="card bg-success bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-success shadow-success rounded-circle text-white mb-3">
                      <i className="fi fi-sr-shopping-bag"></i>
                    </div>
                    <h3>776</h3>
                    <h6 className="mb-0">Job Applicants</h6>
                    <small className="fw-medium">
                      <span className="text-success">
                        <i className="fi fi-rr-arrow-small-down scale-3x"></i> +8%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg">
                <div className="card bg-danger bg-opacity-05 shadow-none border-0">
                  <div className="card-body">
                    <div className="avatar bg-danger shadow-danger rounded-circle text-white mb-3">
                      <i className="fi fi-sr-clock-three"></i>
                    </div>
                    <h3>1017</h3>
                    <h6 className="mb-0">Over Time</h6>
                    <small className="fw-medium">
                      <span className="text-danger">
                        <i className="fi fi-rr-arrow-small-down scale-3x"></i> -8%
                      </span> Last Month
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div> 
          <div className="col-xxl-3">
            <div className="card overflow-hidden z-1">
              <div className="card-body">
                <div className="w-75">
                  <h6 className="card-title">Create Announcement</h6>
                  <p>Make a announcement to your employee</p>
                </div>
                <img src="https://gxon.layoutdrop.com/demo/assets/images/media/svg/media1.svg" alt="" className="position-absolute bottom-0 end-0 z-n1"/>
              </div>
              <div className="card-footer border-0 pt-0">
                <a href="calendar.html" className="btn btn-outline-light waves-effect btn-shadow">Create Now</a>
              </div>
            </div>
          </div>
          
          </div>
          </main>
          
         
        )}
      <div className='row'>
   {/* Employee Structure Chart */}
        <div className="col-xxl-7 col-lg-6">
      <div className="card">
        <div className="card-header d-flex align-items-center justify-content-between border-0 pb-0">
          <h6 className="card-title mb-0">Employee Structure</h6>
          <button type="button" className="btn btn-sm btn-outline-light btn-shadow waves-effect">Download Report</button>
        </div>
        <div className="card-body p-2">
          <div id="chartEmployee" style={{ minHeight: '335px' }}>
            <ApexChart
              options={chartData.options}
              series={chartData.series}
              type="donut"
              height={320}
            />
          </div>
        </div>
      </div>
    </div> 

    <div className="col-xxl-5 col-lg-6">
      <div className="card">
        {/* Header */}
        <div className="card-header d-flex align-items-center justify-content-between border-0 pb-0">
          <h6 className="card-title mb-0">Company Pay</h6>
          <select
            className="form-select form-select-sm w-auto"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
            <option value="2021">2021</option>
          </select>
        </div>

        {/* Body */}
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-sm-6">
              <div className="maxw-250px ratio ratio-1x1 d-flex justify-content-center align-items-center">
                <ApexChart
                  options={options}
                  series={series}
                  type="donut"
                  height={240}
                  width={240}
                />
              </div>
            </div>
            <div className="col-sm-6">
              <div className="d-grid gap-2">
                {[
                  { label: 'Salary', percent: '15%', color: 'danger' },
                  { label: 'Bonus', percent: '08%', color: 'success' },
                  { label: 'Commission', percent: '20%', color: 'info' },
                  { label: 'Overtime', percent: '11%', color: 'secondary' },
                  { label: 'Reimbursement', percent: '28%', color: 'primary' },
                  { label: 'Benefits', percent: '18%', color: 'warning' },
                ].map((item, idx) => (
                  <div key={idx} className="d-flex gap-1 align-items-center mx-1">
                    <i className={`fa fa-circle text-${item.color} text-2xs me-1`}></i>
                    <strong className="text-dark fw-semibold">{item.percent}</strong> {item.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="card-footer">
          <div className="row gy-3 align-items-center">
            <div className="col-sm-6">
              <p className="mb-0">{year} Download Report Company Trends and Insights</p>
            </div>
            <div className="col-sm-6 text-sm-end">
              <button type="button" className="btn btn-primary waves-effect waves-light">
                <i className="fi fi-rr-download me-1"></i> Download Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
      </div>
       <div className="col-xxl-4 col-lg-5">
      <div className="card">
        <div className="card-header d-flex align-items-center justify-content-between border-0 pb-0">
          <h6 className="card-title mb-0">Recent Job Application</h6>
          <Link href="/recruitment" className="btn-link">View All</Link>
        </div>

        <div className="card-body pb-3">
          <ul className="list-group list-group-hover list-group-smooth list-group-unlined list-group-outer">
            {applicants.map((applicant, index) => (
              <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                <div className="avatar rounded-circle me-1">
                  <Image src={applicant.avatar} alt={applicant.name} width={40} height={40} />
                </div>
                <div className="ms-2 me-auto">
                  <h6 className="mb-0">{applicant.name}</h6>
                  <small>{applicant.role}</small>
                </div>

                <div className="dropdown select-status">
                  <button
                    className={`btn btn-sm dropdown-toggle waves-effect waves-light ${statusClasses[applicant.status]}`}
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {applicant.status}
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end">
                    {Object.keys(statusClasses).map((status) => (
                      <li key={status}>
                        <a
                          className="dropdown-item"
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            handleStatusChange(index, status);
                          }}
                        >
                          {status}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  

        {/* Active Timer */}
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>Time Tracker</Card.Header>
              <Card.Body>
                {activeTimer ? (
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>Active Timer:</strong> {activeTimer.task?.title}
                      <br />
                      <small>Started: {new Date(activeTimer.startTime).toLocaleTimeString()}</small>
                    </div>
                    <Button variant="danger" onClick={stopTimer}>Stop Timer</Button>
                  </div>
                ) : (
                  <p>No active timer</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* My Tasks */}
        <Row>
          <Col>
            <Card>
              <Card.Header>My Tasks</Card.Header>
              <Card.Body>
                {myTasks.length > 0 ? (
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th>Task</th>
                        <th>Project</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myTasks.map((task) => (
                        <tr key={task._id}>
                          <td>{task.title}</td>
                          <td>{task.project?.name}</td>
                          <td>
                            <span className={`badge bg-${
                              task.status === 'completed' ? 'success' :
                              task.status === 'in_progress' ? 'warning' : 'secondary'
                            }`}>
                              {task.status}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${
                              task.priority === 'high' ? 'danger' :
                              task.priority === 'medium' ? 'warning' : 'info'
                            }`}>
                              {task.priority}
                            </span>
                          </td>
                          <td>
                            {!activeTimer && (
                              <Button 
                                size="sm" 
                                variant="success"
                                onClick={() => startTimer(task._id)}
                              >
                                Start Timer
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <p>No tasks assigned</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
        </Container>
      </div>
      <div className="d-lg-none" style={{ paddingTop: '60px' }}>
        <Container>
          <h2>Dashboard</h2>
          {/* Mobile content - same as above but without sidebar margin */}
        </Container>
      </div>
    </ProtectedRoute>
  );
}