import { useState } from 'react';
import { Link } from 'react-router-dom';
import img from '../../assets/homepage.png';
import CollegeCareLogo from '../../components/CollegeCareLogo';
import {
  ArrowRight,
  Monitor,
  Wifi,
  Printer,
  Projector,
  Phone,
  Mail,
  Clock,
  Headset,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';

const services = [
  {
    icon: Monitor,
    title: 'คอมพิวเตอร์',
    desc: 'ปัญหาคอมพิวเตอร์และอุปกรณ์ต่อพ่วง',
  },
  {
    icon: Wifi,
    title: 'เครือข่าย Internet',
    desc: 'ปัญหาสัญญาณและอินเทอร์เน็ตขัดข้อง',
  },
  {
    icon: Printer,
    title: 'เครื่องพิมพ์',
    desc: 'ปัญหาเครื่องพิมพ์และเอกสารไม่ออก',
  },
  {
    icon: Projector,
    title: 'อุปกรณ์โสตทัศน์',
    desc: 'โปรเจกเตอร์และอุปกรณ์ห้องประชุม',
  },
];

const steps = [
  {
    number: '1',
    title: 'แจ้งปัญหา',
    desc: 'กรอกข้อมูลและรายละเอียดปัญหาที่พบ',
  },
  {
    number: '2',
    title: 'เจ้าหน้าที่ตรวจสอบ',
    desc: 'รับเรื่องและมอบหมายช่างผู้รับผิดชอบ',
  },
  {
    number: '3',
    title: 'ติดตามสถานะ',
    desc: 'ตรวจสอบความคืบหน้าได้ตลอดเวลา',
  },
];

const faqs = [
  {
    q: 'ใครสามารถใช้งานระบบแจ้งปัญหา College Care ได้บ้าง?',
    a: 'นักศึกษา อาจารย์ และบุคลากรภายในวิทยาลัยสามารถสมัครสมาชิกและเข้าสู่ระบบเพื่อแจ้งปัญหาได้ทันที',
  },
  {
    q: 'ใช้เวลาดำเนินการแก้ไขปัญหานานเท่าไร?',
    a: 'เจ้าหน้าที่จะรับเรื่องและประเมินอาการภายในวันทำการ โดยงานเร่งด่วนจะได้รับการจัดลำดับความสำคัญก่อน',
  },
  {
    q: 'สามารถติดตามสถานะการซ่อมได้ที่ไหน?',
    a: 'หลังเข้าสู่ระบบ สามารถดูความคืบหน้าและข้อความเพิ่มเติมจากช่างได้ที่เมนู "รายการของฉัน"',
  },
];

export default function Homepage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div id="home" className="min-h-screen bg-[#F6F4FD] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-purple-100/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <CollegeCareLogo to="/" size="md" />

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="text-[#6D28D9] font-semibold transition-colors">
              หน้าแรก
            </a>
            <a href="#services" className="hover:text-[#6D28D9] transition-colors">
              บริการ
            </a>
            <a href="#how-to-use" className="hover:text-[#6D28D9] transition-colors">
              วิธีการใช้งาน
            </a>
            <a href="#faq" className="hover:text-[#6D28D9] transition-colors">
              คำถามที่พบบ่อย
            </a>
            <a href="#contact" className="hover:text-[#6D28D9] transition-colors">
              ติดต่อเรา
            </a>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-2.5">
            <Link
              to="/auth/login"
              className="px-4 py-2 text-sm font-semibold text-[#6D28D9] bg-white border border-purple-200 rounded-xl hover:bg-purple-50 transition-colors"
            >
              เข้าสู่ระบบ
            </Link>
            <Link
              to="/auth/register"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#6D28D9] rounded-xl hover:bg-[#5B21B6] shadow-sm shadow-purple-700/20 transition-all"
            >
              สมัครสมาชิก
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="เปิดเมนูนำทาง"
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-purple-50 hover:text-[#6D28D9] transition-colors"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-purple-100 bg-white px-4 py-4 space-y-3 shadow-lg">
            <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
              <a
                href="#home"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-[#6D28D9] bg-purple-50"
              >
                หน้าแรก
              </a>
              <a
                href="#services"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-purple-50"
              >
                บริการ
              </a>
              <a
                href="#how-to-use"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-purple-50"
              >
                วิธีการใช้งาน
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-purple-50"
              >
                คำถามที่พบบ่อย
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-purple-50"
              >
                ติดต่อเรา
              </a>
            </nav>
            <div className="pt-2 border-t border-purple-100 grid grid-cols-2 gap-2.5">
              <Link
                to="/auth/login"
                className="text-center px-4 py-2.5 text-sm font-semibold text-[#6D28D9] border border-purple-200 rounded-xl hover:bg-purple-50"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                to="/auth/register"
                className="text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#6D28D9] rounded-xl hover:bg-[#5B21B6]"
              >
                สมัครสมาชิก
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-8 sm:pb-12">
          <div className="cc-hero-gradient rounded-3xl overflow-hidden border border-purple-200/60 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
                <p className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#6D28D9]">
                  IT Support System
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1E1B4B] leading-tight">
                  แจ้งปัญหา IT{' '}
                  <span className="text-[#6D28D9]">ได้ง่าย ๆ</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  ระบบแจ้งปัญหาและติดตามงานบริการด้านเทคโนโลยีสารสนเทศภายในวิทยาลัย
                  สะดวก รวดเร็ว ตรวจสอบสถานะได้แบบเรียลไทม์
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <Link
                    to="/auth/login"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-bold text-white bg-[#6D28D9] hover:bg-[#5B21B6] rounded-xl shadow-md shadow-purple-700/25 hover:shadow-lg transition-all"
                  >
                    แจ้งปัญหา IT
                    <ArrowRight size={19} />
                  </Link>
                  <a
                    href="#how-to-use"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#4C1D95] bg-white/80 hover:bg-white border border-purple-200/80 rounded-xl transition-colors"
                  >
                    ดูวิธีการใช้งาน
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                <img
                  src={img}
                  alt="เจ้าหน้าที่ IT กำลังดูแลระบบและแก้ไขปัญหาคอมพิวเตอร์"
                  className="w-full max-w-md lg:max-w-lg rounded-2xl object-contain drop-shadow-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="text-center sm:text-left mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
              บริการของเรา
            </h2>
            <p className="text-slate-500 mt-1.5 text-sm sm:text-base">
              ครอบคลุมการดูแลอุปกรณ์และระบบสารสนเทศภายในวิทยาลัย
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="cc-card rounded-2xl p-6 text-center hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-900/5 transition-all duration-200 group"
                >
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center group-hover:bg-[#6D28D9] group-hover:text-white transition-colors duration-200">
                    <Icon size={30} strokeWidth={1.9} />
                  </div>
                  <h3 className="font-bold text-[#1E1B4B] text-base sm:text-lg">
                    {service.title}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
                    {service.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How to Use Section */}
        <section id="how-to-use" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="cc-card rounded-3xl p-6 sm:p-10">
            <div className="text-center sm:text-left mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
                วิธีการใช้งาน
              </h2>
              <p className="text-slate-500 mt-1.5 text-sm sm:text-base">
                แจ้งปัญหาได้ง่าย ๆ เพียง 3 ขั้นตอน
              </p>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
              {/* Connecting line on desktop */}
              <div className="hidden md:block absolute top-6 left-[12%] right-[12%] h-0.5 bg-purple-100 pointer-events-none" />

              {steps.map((step) => (
                <div
                  key={step.number}
                  className="relative flex md:flex-col items-start md:items-start gap-4 bg-[#FAF9FF] md:bg-transparent rounded-2xl p-4 md:p-0 border border-purple-100/60 md:border-0"
                >
                  <div className="w-12 h-12 rounded-full bg-[#6D28D9] text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-md shadow-purple-700/20 relative z-10">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1E1B4B] text-base sm:text-lg">
                      {step.title}
                    </h3>
                    <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
                คำถามที่พบบ่อย
              </h2>
              <p className="text-slate-500 mt-2 text-sm sm:text-base leading-relaxed">
                รวมคำตอบเกี่ยวกับการใช้งานระบบแจ้งปัญหา IT และขั้นตอนการติดตามงาน
              </p>
            </div>
            <div className="lg:col-span-8 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="cc-card rounded-2xl overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-[#1E1B4B] hover:bg-purple-50/40 transition-colors"
                    >
                      <span className="text-sm sm:text-base">{item.q}</span>
                      <ChevronDown
                        size={18}
                        className={`text-[#6D28D9] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-purple-50 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-white border-t border-purple-100 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#4C1D95]">
              <Headset size={18} className="text-[#6D28D9]" />
              <span>ติดต่อแจ้งปัญหา</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Phone size={15} className="text-[#6D28D9]" />
                โทร. 044-000-000
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail size={15} className="text-[#6D28D9]" />
                อีเมล it@college.ac.th
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={15} className="text-[#6D28D9]" />
                เวลาให้บริการ 08:30 - 16:30 น.
              </span>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <p>© 2026 College Care | ระบบแจ้งปัญหาเทคโนโลยีสารสนเทศภายในวิทยาลัย</p>
            <p>All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}