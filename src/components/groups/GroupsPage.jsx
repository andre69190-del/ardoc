import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Plus, LogIn, Copy, Check, ChevronDown, Crown,
  Shield, Pencil, Eye, Trash2, DoorOpen, UserCog,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/i18n';
import * as groups from '../../lib/groupsService';

const ROLE_INFO = {
  admin:  { labelKey: 'grp.role.admin',  icon: Shield },
  editor: { labelKey: 'grp.role.editor', icon: Pencil },
  viewer: { labelKey: 'grp.role.viewer', icon: Eye },
};

function RoleBadge({ role }) {
  const { t } = useI18n();
  const info = ROLE_INFO[role] || ROLE_INFO.viewer;
  const Icon = info.icon;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-terracotta/10 text-terracotta">
      <Icon size={11} /> {t(info.labelKey)}
    </span>
  );
}

export default function GroupsPage() {
  const { user, isDemo, isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();
  const { t } = useI18n();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [members, setMembers] = useState({}); // groupId -> [members]
  const [copied, setCopied] = useState(null);

  const canUseGroups = isAuthenticated && !isDemo;

  const reload = useCallback(async () => {
    if (!canUseGroups) { setLoading(false); return; }
    try {
      setList(await groups.listMyGroups());
    } catch (err) {
      console.error(err); showError(t('grp.t.loadErr'));
    } finally {
      setLoading(false);
    }
  }, [canUseGroups, showError]);

  useEffect(() => { reload(); }, [reload]);

  const loadMembers = async (groupId) => {
    try {
      const m = await groups.getMembers(groupId);
      setMembers((prev) => ({ ...prev, [groupId]: m }));
    } catch (err) {
      console.error(err); showError(t('grp.t.membersErr'));
    }
  };

  const toggleOpen = (groupId) => {
    const next = openId === groupId ? null : groupId;
    setOpenId(next);
    if (next && !members[next]) loadMembers(next);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (newName.trim().length < 2) { showError(t('grp.t.nameReq')); return; }
    setBusy(true);
    try {
      await groups.createGroup(newName);
      setNewName('');
      success(t('grp.t.created'));
      await reload();
    } catch (err) {
      console.error(err); showError(t('grp.t.createFail'));
    } finally { setBusy(false); }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (joinCode.trim().length < 4) { showError(t('grp.t.codeReq')); return; }
    setBusy(true);
    try {
      await groups.joinByCode(joinCode);
      setJoinCode('');
      success(t('grp.t.joined'));
      await reload();
    } catch (err) {
      console.error(err); showError(err.message || t('grp.t.joinFail'));
    } finally { setBusy(false); }
  };

  const copyCode = async (code) => {
    try { await navigator.clipboard.writeText(code); setCopied(code); setTimeout(() => setCopied(null), 1500); } catch {}
  };

  const myRole = (g) => {
    if (user && g.owner_id === user.id) return 'admin';
    const m = (members[g.id] || []).find((x) => x.user_id === user?.id);
    return m?.role || 'viewer';
  };

  const changeRole = async (g, member, role) => {
    try {
      await groups.setRole(member.id, role);
      await loadMembers(g.id);
      success(t('grp.t.roleUpdated'));
    } catch (err) { showError(t('grp.t.roleFail')); }
  };

  const kick = async (g, member) => {
    try { await groups.removeMember(member.id); await loadMembers(g.id); await reload(); success(t('grp.t.kicked')); }
    catch (err) { showError(t('grp.t.kickFail')); }
  };

  const leave = async (g) => {
    try { await groups.leaveGroup(g.id); setOpenId(null); await reload(); success(t('grp.t.left')); }
    catch (err) { showError(t('grp.t.leaveFail')); }
  };

  const removeGroup = async (g) => {
    try { await groups.deleteGroup(g.id); setOpenId(null); await reload(); success(t('grp.t.deleted')); }
    catch (err) { showError(t('grp.t.delFail')); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <Users size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.groups.t')}</h1>
          <p className="text-sm text-stein">{t('page.groups.s')}</p>
        </div>
      </div>

      {!canUseGroups ? (
        <div className="card p-6 mt-6 text-center">
          <Users size={28} className="text-stein/40 mx-auto mb-3" />
          <p className="text-sm font-semibold text-waldboden mb-1">{t('grp.needAccount')}</p>
          <p className="text-xs text-stein/60 max-w-sm mx-auto">
            {t('grp.needAccountSub')}
          </p>
        </div>
      ) : (
        <div className="space-y-4 mt-6">
          {/* Anlegen + Beitreten */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <form onSubmit={handleCreate} className="card p-4">
              <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('grp.newGroup')}</label>
              <div className="flex gap-2">
                <input className="input flex-1" placeholder={t('grp.newGroupPh')}
                  value={newName} onChange={(e) => setNewName(e.target.value)} />
                <button type="submit" disabled={busy}
                  className="btn-primary flex items-center gap-1.5 disabled:opacity-50">
                  <Plus size={15} /> {t('grp.create')}
                </button>
              </div>
            </form>
            <form onSubmit={handleJoin} className="card p-4">
              <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('grp.join')}</label>
              <div className="flex gap-2">
                <input className="input flex-1 font-mono" placeholder={t('grp.codePh')}
                  value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
                <button type="submit" disabled={busy}
                  className="btn-secondary flex items-center gap-1.5 disabled:opacity-50">
                  <LogIn size={15} /> {t('grp.join')}
                </button>
              </div>
            </form>
          </div>

          {/* Gruppenliste */}
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-6 h-6 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
            </div>
          ) : list.length === 0 ? (
            <p className="text-center text-sm text-stein/50 py-8">
              {t('grp.noGroups')}
            </p>
          ) : (
            list.map((g) => {
              const role = myRole(g);
              const isOwner = user && g.owner_id === user.id;
              const isAdmin = role === 'admin' || isOwner;
              const open = openId === g.id;
              return (
                <div key={g.id} className="card overflow-hidden">
                  <button onClick={() => toggleOpen(g.id)}
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-sand-50/40 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-terracotta/10 flex items-center justify-center shrink-0">
                      <Users size={16} className="text-terracotta" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-waldboden truncate">{g.name}</p>
                        {isOwner && <Crown size={13} className="text-bernstein shrink-0" />}
                      </div>
                      <p className="text-xs text-stein/55">{g.memberCount} {g.memberCount === 1 ? t('grp.memberOne') : t('grp.memberMany')}</p>
                    </div>
                    <RoleBadge role={role} />
                    <ChevronDown size={16} className={`text-stein/40 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} className="border-t border-sand-100">
                        <div className="p-4 space-y-4">
                          {/* Einladungscode */}
                          <div className="flex items-center justify-between gap-2 bg-sand-50/60 rounded-xl p-3">
                            <div>
                              <p className="text-[10px] font-semibold text-stein/50 uppercase tracking-wider">{t('grp.inviteCode')}</p>
                              <p className="font-mono text-sm text-waldboden">{g.invite_code}</p>
                            </div>
                            <button onClick={() => copyCode(g.invite_code)}
                              className="flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700 px-3 py-1.5 rounded-lg hover:bg-terracotta/5">
                              {copied === g.invite_code ? <><Check size={14} /> {t('grp.copied')}</> : <><Copy size={14} /> {t('grp.copy')}</>}
                            </button>
                          </div>

                          {/* Mitglieder */}
                          <div>
                            <p className="text-[10px] font-semibold text-stein/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <UserCog size={12} /> {t('grp.membersLabel')}
                            </p>
                            <div className="space-y-1.5">
                              {(members[g.id] || []).map((m) => {
                                const memberIsOwner = m.user_id === g.owner_id;
                                const isMe = m.user_id === user?.id;
                                return (
                                  <div key={m.id} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-sand-100/70">
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm text-waldboden truncate">
                                        {m.member_name || t('grp.memberFallback')} {isMe && <span className="text-stein/40">{t('grp.you')}</span>}
                                      </p>
                                    </div>
                                    {memberIsOwner ? (
                                      <RoleBadge role="admin" />
                                    ) : isAdmin ? (
                                      <select value={m.role} onChange={(e) => changeRole(g, m, e.target.value)}
                                        className="text-xs border border-sand-200 rounded-lg px-2 py-1 bg-white text-waldboden">
                                        <option value="viewer">{t('grp.role.viewer')}</option>
                                        <option value="editor">{t('grp.role.editor')}</option>
                                        <option value="admin">{t('grp.role.admin')}</option>
                                      </select>
                                    ) : (
                                      <RoleBadge role={m.role} />
                                    )}
                                    {isAdmin && !memberIsOwner && !isMe && (
                                      <button onClick={() => kick(g, m)} title={t('grp.remove')}
                                        className="text-error/60 hover:text-error p-1 rounded">
                                        <Trash2 size={14} />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Aktionen */}
                          <div className="flex flex-wrap gap-2 pt-1">
                            {!isOwner && (
                              <button onClick={() => leave(g)}
                                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-stein/70 hover:text-waldboden hover:bg-sand-50">
                                <DoorOpen size={14} /> {t('grp.leave')}
                              </button>
                            )}
                            {isOwner && (
                              <button onClick={() => removeGroup(g)}
                                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-error/70 hover:text-error hover:bg-error/5">
                                <Trash2 size={14} /> {t('grp.delete')}
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
