import React, { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Plus, Clock, Sparkles, Check } from 'lucide-react';
import { TimelinePhase, TimelineTask } from '../types';

interface PartyTimelineViewProps {
  timeline: TimelinePhase[];
  onToggleTask: (phaseId: string, taskId: string) => void;
  onAddTask: (phaseId: string, text: string) => void;
  onOpenChatWithPrompt: (prompt: string) => void;
}

export const PartyTimelineView: React.FC<PartyTimelineViewProps> = ({
  timeline,
  onToggleTask,
  onAddTask,
  onOpenChatWithPrompt,
}) => {
  const [newTaskPhaseId, setNewTaskPhaseId] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState<string>('');

  const totalTasks = timeline.reduce((sum, p) => sum + p.tasks.length, 0);
  const completedTasks = timeline.reduce(
    (sum, p) => sum + p.tasks.filter((t) => t.completed).length,
    0
  );
  const percent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleAddNewTask = (phaseId: string) => {
    if (!newTaskText.trim()) return;
    onAddTask(phaseId, newTaskText.trim());
    setNewTaskText('');
    setNewTaskPhaseId(null);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>Event Master Timeline & Schedule</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {completedTasks}/{totalTasks} Complete
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Step-by-step master checklist organized chronologically from early shopping to party hour.
            </p>
          </div>

          <button
            onClick={() => onOpenChatWithPrompt('Generate a detailed hour-by-hour host schedule for the day of the party.')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>AI Customize Schedule</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4">
          <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-600 h-full transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="text-xs font-bold text-slate-700">{percent}% Done</span>
        </div>
      </div>

      {/* Timeline Phases */}
      <div className="space-y-4">
        {timeline.map((phase, idx) => {
          const phaseTasksCount = phase.tasks.length;
          const phaseDoneCount = phase.tasks.filter((t) => t.completed).length;

          return (
            <div
              key={phase.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs relative"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">
                        {phase.timeframe}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-sm font-bold text-slate-900">{phase.title}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {phaseDoneCount}/{phaseTasksCount} tasks
                  </span>
                  <button
                    onClick={() => {
                      setNewTaskPhaseId(phase.id);
                      setNewTaskText('');
                    }}
                    className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                    title="Add task to this phase"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tasks in Phase */}
              <div className="space-y-2">
                {phase.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => onToggleTask(phase.id, task.id)}
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                      task.completed ? 'bg-slate-50 opacity-75' : 'hover:bg-indigo-50/30 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        task.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <span
                      className={`text-xs ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Inline Add Task Form */}
              {newTaskPhaseId === phase.id && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <input
                    type="text"
                    autoFocus
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddNewTask(phase.id);
                      if (e.key === 'Escape') setNewTaskPhaseId(null);
                    }}
                    placeholder="e.g. Put prosecco on ice in silver chiller..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <button
                    onClick={() => handleAddNewTask(phase.id)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setNewTaskPhaseId(null)}
                    className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
