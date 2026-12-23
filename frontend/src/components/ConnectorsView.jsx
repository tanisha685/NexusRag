import React, { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Database,
  FilePlus2,
  FileText,
  FolderUp,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  ShieldAlert,
  Trash2,
  Unplug,
  Upload,
  X,
} from 'lucide-react'
import { api } from '../lib/api'

function formatBytes(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ConnectorsView({ user, onGoChat }) {
  const [catalog, setCatalog] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [busyId, setBusyId] = useState(null)

  // Modal state for connecting an external source with explicit permission scopes
  const [modalSource, setModalSource] = useState(null)
  const [selectedScopes, setSelectedScopes] = useState([])
  const [accountLabel, setAccountLabel] = useState('')
  const [connecting, setConnecting] = useState(false)

  // Modal for pasting a company note
  const [noteOpen, setNoteOpen] = useState(false)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')
  const [noteAccess, setNoteAccess] = useState('company')
  const [savingNote, setSavingNote] = useState(false)

  // File / folder upload refs
  const fileInputRef = useRef(null)
  const folderInputRef = useRef(null)
  const [uploadAccess, setUploadAccess] = useState('company')
  const [uploading, setUploading] = useState(false)

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    refreshAll()
  }, [])

  function showToast(message, type = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4500)
  }

  async function refreshAll() {
    setLoading(true)
    try {
      const [catRes, docRes] = await Promise.all([api.getCatalog(), api.listDocuments()])
      setCatalog(catRes.catalog || [])
      setDocuments(docRes.documents || [])
    } catch (e) {
      showToast(e.message || 'Failed to load data sources', 'error')
    } finally {
      setLoading(false)
    }
  }

  function openConnectModal(source) {
    setModalSource(source)
    setSelectedScopes(
      source.selected_scopes?.length
        ? source.selected_scopes
        : source.available_scopes.map((s) => s.id)
    )
    setAccountLabel('')
  }

  function toggleScope(scopeId) {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((id) => id !== scopeId) : [...prev, scopeId]
    )
  }

  async function handleConnectSubmit(e) {
    e.preventDefault()
    if (!modalSource || selectedScopes.length === 0) return
    setConnecting(true)
    try {
      const res = await api.connectSource({
        provider: modalSource.provider,
        account_label: accountLabel || undefined,
        scopes: selectedScopes,
      })
      showToast(res.message)
      setModalSource(null)
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setConnecting(false)
    }
  }

  async function handleSync(connectorId) {
    setBusyId(connectorId)
    try {
      const res = await api.syncConnector(connectorId)
      showToast(res.message)
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDisconnect(source) {
    if (
      !window.confirm(
        `Disconnect ${source.name}? All of its indexed files will be removed from the AI search index.`
      )
    )
      return
    setBusyId(source.connector_id)
    try {
      const res = await api.disconnectSource(source.connector_id)
      showToast(res.message)
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleFilesSelected(e) {
    const fileList = Array.from(e.target.files || [])
    if (!fileList.length) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('access_level', uploadAccess)
      fileList.forEach((f) => formData.append('files', f))
      const res = await api.uploadDocuments(formData)
      if (res.uploaded?.length > 0 && (!res.errors || res.errors.length === 0)) {
        showToast(`Uploaded ${res.uploaded.length} file(s) (${res.total_chunks} chunks indexed).`)
      } else if (res.uploaded?.length > 0 && res.errors?.length > 0) {
        const reasons = res.errors.map((err) => `${err.filename}: ${err.error}`).join(' | ')
        showToast(
          `Uploaded ${res.uploaded.length} file(s), ${res.errors.length} failed — ${reasons}`,
          'error'
        )
      } else {
        const reasons = (res.errors || []).map((err) => `${err.filename}: ${err.error}`).join(' | ')
        showToast(`Upload failed — ${reasons || 'No readable files could be processed.'}`, 'error')
      }
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleAddNote(e) {
    e.preventDefault()
    setSavingNote(true)
    try {
      await api.addNote({
        title: noteTitle,
        content: noteContent,
        access_level: noteAccess,
      })
      showToast(`Added "${noteTitle}" to your company knowledge base.`)
      setNoteOpen(false)
      setNoteTitle('')
      setNoteContent('')
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSavingNote(false)
    }
  }

  async function handleToggleAllowed(doc) {
    setBusyId(doc.id)
    try {
      await api.updateDocAccess(doc.id, { is_allowed: !doc.is_allowed })
      showToast(
        !doc.is_allowed
          ? `Allowed AI access to "${doc.title}" (re-indexed into Qdrant).`
          : `Revoked AI access to "${doc.title}" (purged from Qdrant).`
      )
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleLevel(doc) {
    const next = doc.access_level === 'admin_only' ? 'company' : 'admin_only'
    setBusyId(doc.id)
    try {
      await api.updateDocAccess(doc.id, { access_level: next })
      showToast(`Updated visibility of "${doc.title}" to ${next.replace('_', ' ')}.`)
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteDoc(doc) {
    if (!window.confirm(`Permanently delete "${doc.title}" from your knowledge base?`)) return
    setBusyId(doc.id)
    try {
      await api.deleteDocument(doc.id)
      showToast(`Deleted "${doc.title}".`)
      await refreshAll()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  const allowedCount = documents.filter((d) => d.is_allowed).length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Data Connectors &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Connect your company&apos;s file databases or upload local files. The AI can only search
            documents explicitly marked <strong>Allowed</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {allowedCount > 0 && (
            <button
              onClick={onGoChat}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Ask AI ({allowedCount} ready) →
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            toast.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Upload / Local Folder / Note bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Upload Company Files or Folders
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Supports `.pdf`, `.docx`, `.pptx`, `.txt`, `.md`, `.html`, `.csv`, `.json`, `.yaml`,
              `.py`, `.js`, `.ts`, `.sql`, and `.log`.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <select
                value={uploadAccess}
                onChange={(e) => setUploadAccess(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
              >
                <option value="company">Visible: Whole Company</option>
                <option value="admin_only">Visible: Admins Only</option>
              </select>
            )}

            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFilesSelected}
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              webkitdirectory=""
              directory=""
              className="hidden"
              onChange={handleFilesSelected}
            />

            <button
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              Upload Files
            </button>
            <button
              disabled={uploading}
              onClick={() => folderInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <FolderUp className="h-3.5 w-3.5" />
              Connect Folder
            </button>
            <button
              onClick={() => setNoteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Add Policy Note
            </button>
          </div>
        </div>
      </div>

      {/* External Cloud & Database Connectors Grid */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            External File Databases &amp; SaaS Connectors
          </h2>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            Simulated OAuth with real Qdrant indexing
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.map((item) => (
              <div
                key={item.provider}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: item.accent }}
                    >
                      <Database className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </div>
                  </div>
                  {item.connected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Connected
                    </span>
                  )}
                </div>

                <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>

                {item.connected && (
                  <p className="mt-3 text-xs font-medium text-slate-500">
                    {item.file_count} file(s) synced · {item.selected_scopes.length} scope(s) allowed
                  </p>
                )}

                <div className="mt-4 flex items-center gap-2">
                  {!item.connected ? (
                    <button
                      disabled={!isAdmin}
                      onClick={() => openConnectModal(item)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {isAdmin ? 'Connect & Grant Access' : 'Admin Only'}
                    </button>
                  ) : (
                    <>
                      <button
                        disabled={!isAdmin || busyId === item.connector_id}
                        onClick={() => openConnectModal(item)}
                        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Permissions
                      </button>
                      <button
                        disabled={!isAdmin || busyId === item.connector_id}
                        onClick={() => handleSync(item.connector_id)}
                        title="Re-sync allowed files"
                        className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${
                            busyId === item.connector_id ? 'animate-spin' : ''
                          }`}
                        />
                      </button>
                      <button
                        disabled={!isAdmin || busyId === item.connector_id}
                        onClick={() => handleDisconnect(item)}
                        title="Disconnect & purge vectors"
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Unplug className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Connected Documents Table with LIVE Permission Toggles */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Knowledge Base Files ({documents.length})
            </h2>
            <p className="text-xs text-slate-500">
              Toggling <strong>AI Access OFF</strong> immediately deletes that file&apos;s vectors
              from Qdrant so the AI can never read it.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {allowedCount} allowed · {documents.length - allowedCount} restricted
          </span>
        </div>

        {documents.length === 0 ? (
          <div className="py-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No documents connected yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Connect Google Drive / Notion above or upload a local file to start asking questions.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Document</th>
                  <th className="px-6 py-3">Source</th>
                  <th className="px-6 py-3">Size / Chunks</th>
                  <th className="px-6 py-3">Visibility</th>
                  <th className="px-6 py-3">AI Access</th>
                  {isAdmin && <th className="px-6 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{doc.title}</p>
                      <p className="text-xs text-slate-400">{doc.filename}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">{doc.connector_name}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      {formatBytes(doc.size_bytes)} ·{' '}
                      <span className="font-medium text-slate-800">{doc.num_chunks} chunks</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <button
                        disabled={!isAdmin || busyId === doc.id}
                        onClick={() => handleToggleLevel(doc)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          doc.access_level === 'admin_only'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {doc.access_level === 'admin_only' ? (
                          <Lock className="h-3 w-3" />
                        ) : (
                          <Shield className="h-3 w-3" />
                        )}
                        {doc.access_level === 'admin_only' ? 'Admin only' : 'Company'}
                      </button>
                    </td>
                    <td className="px-6 py-3.5">
                      <button
                        disabled={!isAdmin || busyId === doc.id}
                        onClick={() => handleToggleAllowed(doc)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                          doc.is_allowed ? 'bg-emerald-500' : 'bg-slate-300'
                        } disabled:opacity-50`}
                        title={doc.is_allowed ? 'Allowed — click to revoke' : 'Revoked — click to allow'}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                            doc.is_allowed ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-3.5 text-right">
                        <button
                          disabled={busyId === doc.id}
                          onClick={() => handleDeleteDoc(doc)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete document"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* OAuth Permission Grant Modal */}
      {modalSource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: modalSource.accent }}
                >
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Connect {modalSource.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Select which folders/tables NexusRAG is allowed to read.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalSource(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConnectSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Account / Connection Label (optional)
                </label>
                <input
                  type="text"
                  placeholder={`e.g. corp-${modalSource.provider}@company.com`}
                  value={accountLabel}
                  onChange={(e) => setAccountLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700">
                  Granted Read-Only Scopes
                </p>
                <div className="space-y-2">
                  {modalSource.available_scopes.map((scope) => {
                    const checked = selectedScopes.includes(scope.id)
                    return (
                      <label
                        key={scope.id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                          checked
                            ? 'border-indigo-500 bg-indigo-50/60'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleScope(scope.id)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-slate-800">{scope.label}</span>
                        </div>
                        <span className="text-xs text-slate-500">{scope.files} doc(s)</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Read-only access simulation: realistic sample enterprise documents for the
                  selected scopes will be chunked, embedded, and indexed into your isolated Qdrant
                  collection so you can query them immediately.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalSource(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={connecting || selectedScopes.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {connecting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Allow Access &amp; Sync Files
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Policy Note Modal */}
      {noteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Add Company Note / Policy</h3>
              <button
                onClick={() => setNoteOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddNote} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Travel Expense Policy 2026"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Content</label>
                <textarea
                  required
                  minLength={10}
                  rows={6}
                  placeholder="Paste policy details, FAQs, meeting notes, or documentation..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              {isAdmin && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Visibility
                  </label>
                  <select
                    value={noteAccess}
                    onChange={(e) => setNoteAccess(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="company">Whole Company (All members)</option>
                    <option value="admin_only">Admins Only (Restricted)</option>
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNoteOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNote}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {savingNote && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save &amp; Index Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
