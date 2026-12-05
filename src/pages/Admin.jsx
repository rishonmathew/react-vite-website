import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import supabase from '../assets/lib/supabaseClient'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { 
  LogOut, 
  Calendar, 
  Mail, 
  Star, 
  Users,
  TrendingUp,
  DollarSign,
  CheckCircle,
  X,
  Clock,
  Phone,
  MessageSquare,
  Eye,
  Trash2,
  Filter
} from 'lucide-react'

export default function Admin() {
  const [activeTab, setActiveTab] = useState('bookings')
  const [bookings, setBookings] = useState([])
  const [contacts, setContacts] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [analyticsData, setAnalyticsData] = useState([])
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    totalContacts: 0,
    pendingTestimonials: 0
  })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      // Fetch bookings
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })

      // Fetch contacts
      const { data: contactsData } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false })

      // Fetch testimonials
      const { data: testimonialsData } = await supabase
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false })

      setBookings(bookingsData || [])
      setContacts(contactsData || [])
      setTestimonials(testimonialsData || [])

      // Fetch analytics - last 7 days
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      
      const { data: analyticsRaw } = await supabase
        .from('page_views')
        .select('created_at')
        .gte('created_at', sevenDaysAgo.toISOString())
        .order('created_at', { ascending: true })

      // Group by date
      const groupedByDate = {}
      analyticsRaw?.forEach(view => {
        const date = new Date(view.created_at).toLocaleDateString('en-AU', {
          month: 'short',
          day: 'numeric'
        })
        groupedByDate[date] = (groupedByDate[date] || 0) + 1
      })

      // Convert to array for chart
      const chartData = Object.entries(groupedByDate).map(([date, count]) => ({
        date,
        visitors: count
      }))

      setAnalyticsData(chartData)

      // Calculate stats
      setStats({
        totalBookings: bookingsData?.length || 0,
        pendingBookings: bookingsData?.filter(b => !b.completed)?.length || 0,
        totalContacts: contactsData?.length || 0,
        pendingTestimonials: testimonialsData?.filter(t => !t.approved)?.length || 0
      })
    } catch (error) {
      console.error('Fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const approveTestimonial = async (id) => {
    const { error } = await supabase.from('testimonials').update({ approved: true }).eq('id', id)
    if (error) {
      console.error('Approve error:', error)
      window.alert('Could not approve this review. Please try again.')
      return
    }
    fetchData()
  }

  // Needs the `completed` column from supabase/migrations
  const toggleBookingDone = async (booking) => {
    const { error } = await supabase.from('bookings').update({ completed: !booking.completed }).eq('id', booking.id)
    if (error) {
      console.error('Update error:', error)
      window.alert('Could not update this booking. Has the latest database migration been run?')
      return
    }
    fetchData()
  }

  const deleteItem = async (table, id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return
    
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) {
      console.error('Delete error:', error)
      window.alert('Could not delete this item. Please try again.')
      return
    }
    fetchData()
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="card-hover">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-glow shrink-0`}>
          <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-bold text-white">{value}</div>
          <div className="text-xs sm:text-sm text-slate-400">{label}</div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="theme-dark min-h-screen bg-dark py-4 sm:py-8 px-4 sm:px-6 overflow-x-hidden">
      <div className="max-w-7xl mx-auto w-full">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
              Admin Dashboard
            </h1>
            <p className="text-sm sm:text-base text-slate-400">
              Manage bookings, contacts, and testimonials
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-secondary group w-full sm:w-auto justify-center"
          >
            <LogOut className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Logout
          </button>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <StatCard
            icon={Calendar}
            label="Total Bookings"
            value={stats.totalBookings}
            color="from-primary to-primary-light"
          />
          <StatCard
            icon={Clock}
            label="Pending Bookings"
            value={stats.pendingBookings}
            color="from-blue-500 to-blue-600"
          />
          <StatCard
            icon={Mail}
            label="Total Contacts"
            value={stats.totalContacts}
            color="from-purple-500 to-purple-600"
          />
          <StatCard
            icon={Star}
            label="Pending Reviews"
            value={stats.pendingTestimonials}
            color="from-yellow-500 to-yellow-600"
          />
        </div>

        {/* Analytics Graph */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-6"
        >
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Visitor Analytics - Last 7 Days
          </h2>
          
          {analyticsData.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p>No visitor data yet. Data will appear as people visit your site.</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analyticsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1b25',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="visitors" 
                    stroke="#a855f7" 
                    strokeWidth={2}
                    dot={{ fill: '#a855f7', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              
              <div className="mt-4 p-4 bg-primary/10 border border-primary/20 rounded-lg">
                <p className="text-sm text-slate-300">
                  📊 Total visitors tracked: <span className="font-bold text-white">
                    {analyticsData.reduce((sum, item) => sum + item.visitors, 0)}
                  </span>
                </p>
              </div>
            </>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="card mb-6 overflow-hidden">
          <div className="flex flex-col sm:flex-row gap-2 border-b border-white/10 pb-4 overflow-x-auto">
            {[
              { id: 'bookings', label: 'Bookings', icon: Calendar },
              { id: 'contacts', label: 'Contacts', icon: Mail },
              { id: 'testimonials', label: 'Testimonials', icon: Star }
            ].map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 sm:px-6 py-3 rounded-lg font-medium transition-all w-full sm:w-auto flex-shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-primary text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 inline mr-2" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="card">
          {loading ? (
            <div className="text-center py-12">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 mx-auto border-4 border-primary border-t-transparent rounded-full mb-4"
              />
              <p className="text-slate-400">Loading data...</p>
            </div>
          ) : (
            <>
              {/* Bookings */}
              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  {bookings.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No bookings yet</p>
                  ) : (
                    bookings.map(booking => (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 sm:p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all ${booking.completed ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base sm:text-lg font-semibold text-white mb-1 truncate">
                              {booking.first_name} {booking.last_name}
                              {booking.completed && <span className="ml-2 align-middle text-xs font-medium text-green-400">Done</span>}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-400">
                              {formatDate(booking.created_at)}
                            </p>
                          </div>
                          <button
                            onClick={() => toggleBookingDone(booking)}
                            className="px-3 py-2 rounded-lg text-xs sm:text-sm font-medium bg-green-500/15 text-green-400 hover:bg-green-500/25 transition-colors shrink-0"
                          >
                            {booking.completed ? 'Reopen' : 'Mark done'}
                          </button>
                          <button
                            aria-label="Delete booking"
                            onClick={() => deleteItem('bookings', booking.id)}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                          <div className="flex items-center gap-2 text-slate-300 min-w-0">
                            <Mail className="w-4 h-4 text-primary shrink-0" />
                            <a href={`mailto:${booking.email}`} className="truncate hover:text-white">{booking.email}</a>
                          </div>
                          <div className="flex items-center gap-2 text-slate-300">
                            <Phone className="w-4 h-4 text-primary shrink-0" />
                            <a href={`tel:${booking.phone}`} className="hover:text-white">{booking.phone}</a>
                          </div>
                          <div className="flex items-center gap-2 text-slate-300">
                            <Calendar className="w-4 h-4 text-primary shrink-0" />
                            <span>{booking.preferred_day ? new Date(`${booking.preferred_day}T00:00:00`).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-300">
                            <Clock className="w-4 h-4 text-primary shrink-0" />
                            <span>{booking.preferred_time?.slice(0, 5)} (Brisbane)</span>
                          </div>
                        </div>

                        <div className="mt-4 p-3 sm:p-4 rounded-lg bg-white/5">
                          <div className="flex items-start gap-2">
                            <MessageSquare className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line">{booking.topic}</p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 text-xs">
                          {booking.notify_sms && (
                            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400">
                              SMS Notifications
                            </span>
                          )}
                          {booking.marketing_opt_in && (
                            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400">
                              Marketing Opted In
                            </span>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              )}

              {/* Contacts */}
              {activeTab === 'contacts' && (
                <div className="space-y-4">
                  {contacts.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No contacts yet</p>
                  ) : (
                    contacts.map(contact => (
                      <motion.div
                        key={contact.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 sm:p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base sm:text-lg font-semibold text-white mb-1 truncate">
                              {contact.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-400">
                              {formatDate(contact.created_at)}
                            </p>
                          </div>
                          <button
                            onClick={() => deleteItem('contacts', contact.id)}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-slate-300 mb-4 min-w-0">
                          <Mail className="w-4 h-4 text-primary shrink-0" />
                          <a href={`mailto:${contact.email}`} className="text-xs sm:text-sm truncate hover:text-white">{contact.email}</a>
                        </div>

                        <div className="p-3 sm:p-4 rounded-lg bg-white/5">
                          <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-wrap break-words">
                            {contact.message}
                          </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              )}

              {/* Testimonials */}
              {activeTab === 'testimonials' && (
                <div className="space-y-4">
                  {testimonials.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No testimonials yet</p>
                  ) : (
                    testimonials.map(testimonial => (
                      <motion.div
                        key={testimonial.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 sm:p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4 gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base sm:text-lg font-semibold text-white mb-1 truncate">
                              {testimonial.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-400">
                              {formatDate(testimonial.created_at)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {!testimonial.approved && (
                              <button
                                onClick={() => approveTestimonial(testimonial.id)}
                                className="px-3 sm:px-4 py-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                              >
                                <CheckCircle className="w-4 h-4 inline mr-1" />
                                <span className="hidden sm:inline">Approve</span>
                              </button>
                            )}
                            <button
                              onClick={() => deleteItem('testimonials', testimonial.id)}
                              className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 mb-4">
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                                  i < testimonial.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                          {testimonial.approved && (
                            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                              Approved
                            </span>
                          )}
                        </div>

                        {testimonial.email && (
                          <div className="flex items-center gap-2 text-slate-300 mb-4 text-xs sm:text-sm min-w-0">
                            <Mail className="w-4 h-4 text-primary shrink-0" />
                            <span className="truncate">{testimonial.email}</span>
                          </div>
                        )}

                        <div className="p-3 sm:p-4 rounded-lg bg-white/5">
                          <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-wrap italic break-words">
                            "{testimonial.message}"
                          </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  )
}