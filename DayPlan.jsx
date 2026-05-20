import { useState, useEffect } from "react";
import EmptyState from "./components/EmptyState";
import ProgressBar from "./components/ProgressBar";
import TaskCard from "./components/TaskCard";
import TaskModal from "./components/TaskModal";
import { CATEGORIES } from "./components/data";

export default function DayPlan() {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("dayplan-tasks") || "[]"); } catch { return []; }
  });
  const [dark, setDark] = useState(() => {
    try { return JSON.parse(localStorage.getItem("dayplan-dark") || "false"); } catch { return false; }
  });
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  useEffect(() => {
    localStorage.setItem("dayplan-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("dayplan-dark", JSON.stringify(dark));
  }, [dark]);

  const saveTask = (form) => {
    if (editTask) {
      setTasks(ts => ts.map(t => t.id === editTask.id ? { ...form, id: t.id } : t));
    } else {
      setTasks(ts => [...ts, { ...form, id: Date.now().toString() }]);
    }
    setShowModal(false);
    setEditTask(null);
  };

  const openEdit = (task) => { setEditTask(task); setShowModal(true); };
  const openAdd = () => { setEditTask(null); setShowModal(true); };

  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description || "").toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || t.category === filterCat;
    const matchStatus = filterStatus === "All" || (filterStatus === "Done" ? t.completed : !t.completed);
    return matchSearch && matchCat && matchStatus;
  });

  const completed = tasks.filter(t => t.completed).length;

  const bg = dark
    ? "min-h-screen bg-gradient-to-br from-[#1a0a14] via-[#2a0f20] to-[#1a0a1f]"
    : "min-h-screen bg-gradient-to-br from-[#fff0f5] via-[#fce4f0] to-[#f3e8ff]";

  const chipBase = `text-xs px-3 py-1.5 rounded-full font-semibold cursor-pointer transition-all duration-200 border`;
  const chipActive = dark
    ? "text-white border-transparent"
    : "text-white border-transparent";
  const chipInactive = dark
    ? "border-pink-800/50 text-pink-400 hover:border-pink-700"
    : "border-pink-200 text-pink-500 hover:border-pink-400 bg-white/60";

  return (
    <div className={`${bg} app-shell`}>
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="card-soft site-header mb-8">
          <div>
            <h1 className="site-title">DayPlan 🎀</h1>
            <p className="site-sub">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
          </div>
          <button
            onClick={() => setDark(d => !d)}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all duration-300 border btn-ghost`}
            aria-label="Toggle theme"
          >
            {dark ? "🌙" : "☀️"}
          </button>
        </div>

        {/* Progress */}
        <ProgressBar total={tasks.length} completed={completed} dark={dark} />

        {/* Search */}
        <div className={`relative mb-4 rounded-2xl border transition-all card-soft
          ${dark ? "bg-pink-950/40 border-pink-800/30" : "bg-white/80 border-pink-100 shadow-sm"}`}>
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">🔍</span>
          <input
            className={`w-full pl-11 pr-4 py-3 bg-transparent text-sm rounded-2xl outline-none
              ${dark ? "text-pink-100 placeholder-pink-600" : "text-pink-900 placeholder-pink-300"}`}
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-pink-400 hover:text-pink-600">✕</button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            {['All', 'Active', 'Done'].map(s => (
              <button key={s}
                onClick={() => setFilterStatus(s)}
                className={`${chipBase} px-4 py-1.5 ${filterStatus === s ? chipActive : chipInactive}`}
                style={filterStatus === s ? { background: "linear-gradient(135deg, #fb7185, #f472b6, #c084fc)" } : {}}
              >{s}</button>
            ))}
          </div>
          <div className={`w-px self-stretch mx-1 ${dark ? "bg-pink-800/40" : "bg-pink-200"}`} />
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...CATEGORIES].map(c => (
              <button key={c}
                onClick={() => setFilterCat(c)}
                className={`${chipBase} px-4 py-1.5 ${filterCat === c ? chipActive : chipInactive}`}
                style={filterCat === c ? { background: "linear-gradient(135deg, #f472b6, #c084fc)" } : {}}
              >{c}</button>
            ))}
          </div>
        </div>

        {/* Task list */}
        <div className="mb-6">
          {filtered.length === 0
            ? <EmptyState filter={filterCat} dark={dark} />
            : filtered.map(t => (
              <TaskCard
                key={t.id}
                task={t}
                dark={dark}
                onToggle={id => setTasks(ts => ts.map(t => t.id === id ? { ...t, completed: !t.completed } : t))}
                onDelete={id => setTasks(ts => ts.filter(t => t.id !== id))}
                onEdit={openEdit}
              />
            ))}
        </div>

        {/* Stats bar */}
        {tasks.length > 0 && (
          <div className={`rounded-2xl p-4 mb-6 grid grid-cols-3 gap-4 border
            ${dark ? "bg-pink-950/40 border-pink-800/30" : "bg-white/60 border-pink-100 shadow-sm"}`}>
            {[
              { label: "Total", value: tasks.length, icon: "📋" },
              { label: "Active", value: tasks.filter(t => !t.completed).length, icon: "🌸" },
              { label: "Done", value: completed, icon: "💖" },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-2xl mb-0.5">{s.icon}</p>
                <p className={`text-xl font-bold ${dark ? "text-pink-200" : "text-pink-700"}`}>{s.value}</p>
                <p className={`text-xs ${dark ? "text-pink-500" : "text-pink-400"}`}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Add button */}
        <button
          onClick={openAdd}
          className={`btn btn-primary w-full text-base tracking-wide transition-all duration-200 active:scale-95`}
        >
          ✨ Add New Task
        </button>

        <p className={`text-center text-xs mt-6 ${dark ? "text-pink-700" : "text-pink-300"}`}>
          Made with 💗 · Your tasks are saved locally
        </p>
      </div>

      {showModal && (
        <TaskModal
          task={editTask}
          dark={dark}
          onSave={saveTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}
