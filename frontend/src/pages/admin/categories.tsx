import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Monitor,
  Wifi,
  Printer,
  Code2,
  Projector,
  MoreHorizontal,
  X,
  RefreshCw,
  Inbox,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
  type CategoryIconKey,
  type CategoryInput,
  type CategoryItem,
} from '../../services/adminService';

const ICON_OPTIONS: { key: CategoryIconKey; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { key: 'monitor', label: 'คอมพิวเตอร์', icon: Monitor },
  { key: 'wifi', label: 'เครือข่าย', icon: Wifi },
  { key: 'printer', label: 'เครื่องพิมพ์', icon: Printer },
  { key: 'code', label: 'ซอฟต์แวร์', icon: Code2 },
  { key: 'projector', label: 'โสตทัศนูปกรณ์', icon: Projector },
  { key: 'more', label: 'อื่น ๆ', icon: MoreHorizontal },
];

function getCategoryIconComponent(key: CategoryIconKey) {
  return ICON_OPTIONS.find((item) => item.key === key)?.icon ?? MoreHorizontal;
}

const EMPTY_FORM: CategoryInput = {
  name: '',
  description: '',
  icon: 'monitor',
  isActive: true,
};

export default function AdminCategories() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CategoryItem | null>(null);
  const [formValues, setFormValues] = useState<CategoryInput>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setCategories([]);
      setErrorMessage(
        'ไม่สามารถโหลดข้อมูลหมวดหมู่ปัญหาจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? item.isActive : !item.isActive);
      return matchSearch && matchStatus;
    });
  }, [categories, searchQuery, statusFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormValues(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (item: CategoryItem) => {
    setEditingItem(item);
    setFormValues({
      name: item.name,
      description: item.description,
      icon: item.icon,
      isActive: item.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValues.name.trim()) return;
    setIsSubmitting(true);
    setErrorMessage('');
    setFeedbackMessage('');
    try {
      if (editingItem) {
        await updateCategory(editingItem.id, formValues);
        setFeedbackMessage('แก้ไขหมวดหมู่ปัญหาเรียบร้อยแล้ว');
      } else {
        await createCategory(formValues);
        setFeedbackMessage('เพิ่มหมวดหมู่ปัญหาเรียบร้อยแล้ว');
      }
      setIsModalOpen(false);
      await fetchCategories();
    } catch {
      setErrorMessage('ไม่สามารถบันทึกข้อมูลหมวดหมู่ได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: CategoryItem) => {
    const confirmed = window.confirm(`ต้องการลบหมวดหมู่ "${item.name}" หรือไม่?`);
    if (!confirmed) return;
    setErrorMessage('');
    setFeedbackMessage('');
    try {
      await deleteCategory(item.id);
      setFeedbackMessage('ลบหมวดหมู่ปัญหาเรียบร้อยแล้ว');
      await fetchCategories();
    } catch {
      setErrorMessage('ไม่สามารถลบหมวดหมู่ได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            หมวดหมู่ปัญหา
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            จัดการชื่อหมวดหมู่ ไอคอน คำอธิบาย และสถานะการเปิดใช้งาน
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold shadow-md shadow-purple-700/20 transition-all cursor-pointer self-start sm:self-center"
        >
          <Plus size={18} strokeWidth={2.5} />
          เพิ่มหมวดหมู่
        </button>
      </div>

      {/* Feedback & Error Alerts */}
      {feedbackMessage && (
        <div className="cc-card rounded-2xl px-4 py-3 border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 size={18} />
          {feedbackMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="cc-card rounded-2xl px-4 py-3.5 border border-amber-200 bg-amber-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-800">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchCategories()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* Main Card */}
      <div className="cc-card rounded-3xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 sm:p-5 border-b border-purple-50 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาหมวดหมู่..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 sm:w-44"
          >
            <option value="all">ทั้งหมด</option>
            <option value="active">ใช้งาน</option>
            <option value="inactive">ปิดใช้งาน</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9FF] text-slate-500 text-xs font-semibold uppercase tracking-wide border-b border-purple-100/70">
                <th className="py-3.5 px-5 w-16 text-center">ลำดับ</th>
                <th className="py-3.5 px-4">ชื่อหมวดหมู่</th>
                <th className="py-3.5 px-4 text-center w-24">ไอคอน</th>
                <th className="py-3.5 px-4">คำอธิบาย</th>
                <th className="py-3.5 px-4 text-center w-28">สถานะ</th>
                <th className="py-3.5 px-5 text-center w-28">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50 text-sm">
              {isLoading ? (
                [1, 2, 3, 4].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-5">
                      <div className="h-4 w-6 mx-auto rounded bg-purple-100/70" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-32 rounded bg-slate-100" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-8 w-8 mx-auto rounded-lg bg-purple-100/70" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-56 rounded bg-slate-100" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-16 mx-auto rounded-full bg-emerald-50" />
                    </td>
                    <td className="py-4 px-5">
                      <div className="h-7 w-16 mx-auto rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                      <Inbox size={24} />
                    </div>
                    <p className="font-bold text-[#1E1B4B] text-base">
                      ยังไม่มีข้อมูลหมวดหมู่ปัญหา
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      เมื่อเชื่อมต่อ API หรือเพิ่มหมวดหมู่ใหม่ รายการจะแสดงที่นี่
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((item, idx) => {
                  const Icon = getCategoryIconComponent(item.icon);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-purple-50/30 transition-colors"
                    >
                      <td className="py-4 px-5 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#1E1B4B]">
                        {item.name}
                      </td>
                      <td className="py-4 px-4">
                        <div className="w-9 h-9 mx-auto rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
                          <Icon size={18} />
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                        {item.description || '-'}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            item.isActive
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200/70'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {item.isActive ? 'ใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`แก้ไข ${item.name}`}
                            className="p-2 rounded-lg text-[#6D28D9] hover:bg-[#EDE9FE] transition-colors cursor-pointer"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            aria-label={`ลบ ${item.name}`}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-purple-100 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-purple-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E1B4B]">
                {editingItem ? 'แก้ไขหมวดหมู่ปัญหา' : 'เพิ่มหมวดหมู่ปัญหา'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                  ชื่อหมวดหมู่ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formValues.name}
                  onChange={(e) =>
                    setFormValues({ ...formValues, name: e.target.value })
                  }
                  placeholder="เช่น คอมพิวเตอร์"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                  คำอธิบาย
                </label>
                <textarea
                  rows={3}
                  value={formValues.description}
                  onChange={(e) =>
                    setFormValues({ ...formValues, description: e.target.value })
                  }
                  placeholder="รายละเอียดหมวดหมู่ปัญหา..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E1B4B] mb-2">
                  ไอคอนประจำหมวดหมู่
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ICON_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = formValues.icon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setFormValues({ ...formValues, icon: opt.key })}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#EDE9FE] border-[#6D28D9] text-[#6D28D9]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-purple-50/50'
                        }`}
                      >
                        <Icon size={15} />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formValues.isActive}
                  onChange={(e) =>
                    setFormValues({ ...formValues, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                เปิดใช้งานหมวดหมู่นี้
              </label>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {isSubmitting && <Loader2 size={15} className="animate-spin" />}
                  {editingItem ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
