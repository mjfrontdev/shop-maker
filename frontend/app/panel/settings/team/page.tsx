'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStoreStore } from '@/stores/storeStore';
import { teamApi } from '@/lib/api';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import {
  Users,
  Plus,
  Trash2,
  ArrowRight,
  Crown,
  UserCog,
  Eye,
} from 'lucide-react';

interface TeamMember {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  role: string;
  isOwner?: boolean;
}

const roleLabels: Record<string, string> = {
  owner: 'مالک',
  manager: 'مدیر',
  viewer: 'بازدیدکننده',
};

const roleColors: Record<string, 'success' | 'primary' | 'secondary'> = {
  owner: 'success',
  manager: 'primary',
  viewer: 'secondary',
};

const roleIcons: Record<string, any> = {
  owner: Crown,
  manager: UserCog,
  viewer: Eye,
};

export default function TeamPage() {
  const { currentStore } = useStoreStore();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ email: '', role: 'viewer' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, [currentStore]);

  const fetchMembers = async () => {
    if (!currentStore) return;
    try {
      const response = await teamApi.getMembers(currentStore.id);
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching team:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStore) return;

    setSaving(true);
    try {
      await teamApi.addMember({
        storeId: currentStore.id,
        email: formData.email,
        role: formData.role,
      });
      toast.success('عضو جدید اضافه شد');
      setShowModal(false);
      setFormData({ email: '', role: 'viewer' });
      fetchMembers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در افزودن عضو');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (member: TeamMember) => {
    if (!confirm(`آیا از حذف ${member.user.name} مطمئن هستید؟`)) return;

    try {
      await teamApi.removeMember(member.id);
      toast.success('عضو حذف شد');
      fetchMembers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در حذف عضو');
    }
  };

  const handleUpdateRole = async (member: TeamMember, newRole: string) => {
    try {
      await teamApi.updateMember(member.id, { role: newRole });
      toast.success('نقش تغییر کرد');
      fetchMembers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در تغییر نقش');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/panel/settings">
            <Button variant="ghost" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
              بازگشت
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              مدیریت تیم
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              اعضای تیم فروشگاه را مدیریت کنید
            </p>
          </div>
        </div>
        <Button onClick={() => setShowModal(true)} icon={<Plus className="h-4 w-4" />}>
          افزودن عضو
        </Button>
      </div>

      {/* Team Members */}
      <div className="space-y-4">
        {members.map((member) => {
          const RoleIcon = roleIcons[member.role] || Eye;
          return (
            <Card key={member.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="text-lg font-medium text-gray-600 dark:text-gray-400">
                        {member.user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        {member.user.name}
                        {member.isOwner && (
                          <Crown className="h-4 w-4 text-yellow-500" />
                        )}
                      </h3>
                      <p className="text-sm text-gray-500" dir="ltr">
                        {member.user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {!member.isOwner ? (
                      <>
                        <select
                          value={member.role}
                          onChange={(e) => handleUpdateRole(member, e.target.value)}
                          className="px-3 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
                        >
                          <option value="manager">مدیر</option>
                          <option value="viewer">بازدیدکننده</option>
                        </select>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveMember(member)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <Badge variant="success">
                        <RoleIcon className="h-3 w-3 ml-1" />
                        {roleLabels[member.role]}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="افزودن عضو جدید"
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <Input
            label="ایمیل کاربر"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            dir="ltr"
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              نقش
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              <option value="manager">مدیر - دسترسی کامل</option>
              <option value="viewer">بازدیدکننده - فقط مشاهده</option>
            </select>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-sm text-blue-700 dark:text-blue-400">
            <p>کاربر باید قبلاً در سیستم ثبت‌نام کرده باشد.</p>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              انصراف
            </Button>
            <Button type="submit" loading={saving}>
              افزودن
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
