import {
  Mail, Bell, Calendar, FileText, Globe, ShoppingCart, CreditCard,
  Search, Tag, TrendingDown, BarChart2, Users, Briefcase,
  Clock, Shield, BookOpen, Mic, Send, PieChart, Map,
  Receipt, Plane, Share2, Edit3, Target,
  DollarSign, RefreshCw, CheckSquare,
  Inbox, Star, Settings, Eye, Headphones, Archive
} from 'lucide-react'

const ROWS = [
  {
    dir: 'left', dur: '75s',
    items: [
      { icon: FileText,    text: 'Summarize long documents' },
      { icon: Bell,        text: 'Notify before a meeting',       dashed: true },
      { icon: Calendar,    text: 'Schedule meetings from chat' },
      { icon: Mail,        text: 'Read & summarize email' },
      { icon: Globe,       text: 'Translate messages in real time' },
      { icon: Inbox,       text: 'Organize your inbox' },
      { icon: Headphones,  text: 'Answer support tickets' },
      { icon: Archive,     text: 'Sort and archive files' },
      { icon: Send,        text: 'Draft replies and follow-ups',   dashed: true },
    ],
  },
  {
    dir: 'right', dur: '90s',
    items: [
      { icon: Calendar,    text: 'Plan your week' },
      { icon: FileText,    text: 'Take meeting notes' },
      { icon: Globe,       text: 'Sync across time zones' },
      { icon: Receipt,     text: 'Do your taxes',                  dashed: true },
      { icon: CreditCard,  text: 'Track expenses and receipts' },
      { icon: Shield,      text: 'Compare insurance quotes' },
      { icon: RefreshCw,   text: 'Manage subscriptions' },
      { icon: DollarSign,  text: 'Run payroll calculations',       dashed: true },
    ],
  },
  {
    dir: 'left', dur: '65s',
    items: [
      { icon: BarChart2,   text: 'Compare product specs' },
      { icon: Star,        text: 'Negotiate deals',                dashed: true },
      { icon: TrendingDown,text: 'Price-drop alerts' },
      { icon: Tag,         text: 'Find discount codes' },
      { icon: Search,      text: 'Find best prices online' },
      { icon: DollarSign,  text: 'Negotiate refunds',              dashed: true },
      { icon: ShoppingCart,text: 'Track your orders' },
      { icon: PieChart,    text: 'Analyze spending patterns' },
    ],
  },
  {
    dir: 'right', dur: '80s',
    items: [
      { icon: Users,       text: 'Research competitors' },
      { icon: Send,        text: 'Screen and prioritize leads' },
      { icon: FileText,    text: 'Generate invoices',              dashed: true },
      { icon: BookOpen,    text: 'Create presentations from bullet points' },
      { icon: Plane,       text: 'Book travel and hotels' },
      { icon: Share2,      text: 'Draft social posts' },
      { icon: Edit3,       text: 'Write contracts and NDAs',       dashed: true },
      { icon: Mic,         text: 'Transcribe audio' },
    ],
  },
  {
    dir: 'left', dur: '70s',
    items: [
      { icon: Briefcase,   text: 'Draft job descriptions' },
      { icon: Users,       text: 'Run standup summaries' },
      { icon: BarChart2,   text: 'Track OKRs and KPIs',           dashed: true },
      { icon: Bell,        text: 'Monitor news and alerts' },
      { icon: Target,      text: 'Set and track goals' },
      { icon: Send,        text: 'Screen cold outreach',           dashed: true },
      { icon: CheckSquare, text: 'Manage task lists' },
      { icon: Eye,         text: 'Competitive intelligence' },
    ],
  },
]

export default function FeaturesMarquee() {
  return (
    <section style={{ position: 'relative', zIndex: 10, padding: '100px 0', overflow: 'hidden' }}>
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: 60, padding: '0 16px' }}>
        <h2 style={{
          fontSize: 'clamp(2rem, 4.5vw, 3rem)',
          fontWeight: 800, color: '#fff', marginBottom: 10, letterSpacing: '-0.02em',
        }}>
          What can AgentFlow do for you?
        </h2>
        <p style={{ color: '#6b7280', fontSize: 'clamp(1.1rem, 3vw, 1.6rem)', fontWeight: 400 }}>
          One assistant, thousands of use cases
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {ROWS.map((row, i) => (
          <div key={i} className="marquee-row" style={{ overflow: 'hidden', width: '100%' }}>
            <div
              className={row.dir === 'left' ? 'marquee-left' : 'marquee-right'}
              style={{ display: 'flex', width: 'max-content', '--dur': row.dur }}
            >
              {[...row.items, ...row.items, ...row.items].map((item, j) => {
                const Icon = item.icon
                return (
                  <div key={j} style={{
                    flexShrink: 0,
                    display: 'flex', alignItems: 'center', gap: 11,
                    padding: '13px 22px',
                    borderRadius: 14,
                    fontSize: 15, fontWeight: 400,
                    color: '#d1d5db',
                    whiteSpace: 'nowrap',
                    marginRight: 12,
                    background: 'rgba(255,255,255,0.04)',
                    border: item.dashed
                      ? '1px dashed rgba(255,255,255,0.2)'
                      : '1px solid rgba(255,255,255,0.1)',
                  }}>
                    <Icon size={16} strokeWidth={1.5} style={{ color: '#9ca3af', flexShrink: 0 }} />
                    {item.text}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <p style={{
        textAlign: 'center', color: '#4b5563',
        fontStyle: 'italic', marginTop: 56, fontSize: 14, padding: '0 16px',
      }}>
        PS. You can add as many use cases as you want via natural language
      </p>
    </section>
  )
}
