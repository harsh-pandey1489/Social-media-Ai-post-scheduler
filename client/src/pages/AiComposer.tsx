import React, { useEffect, useState } from 'react'
import { PLATFORMS } from '../assets/assets'
import { Loader2Icon, ArrowRightIcon, HistoryIcon, Wand2Icon, ClockIcon, CalendarIcon, XIcon, TimerIcon, Trash2Icon } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const AiComposer = () => {
  const [prompt, setPrompt] = useState("")
  const [Tone, setTone] = useState("Professional")
  const [generatedImage, setGeneratedImage] = useState("")
  const [loading, setLoading] = useState(false)
  const [generations, setGenerations] = useState<any[]>([])

  //scheduling state
  const [activeScheduler, setactiveScheduler] = useState<any>(null)
  const [SelectedPlatForm, setSelectedPlatForm] = useState<string[]>([])
  const [scheduleDate, setScheduleDate] = useState("")
  const [scheduleTime, setScheduleTime] = useState("")
  const [scheduling, setScheduling] = useState(false)

  const fetchGenerations = async () => {
    try {
      const { data } = await api.get("api/posts/generations")
      setGenerations(data)

    } catch (error) {

    }
  }

  useEffect(() => {
    fetchGenerations()
  }, [])

  const handleGenerate = async () => {
    if (!prompt) {
      toast.error("Please enter a prompt")
      return
    }
    setLoading(true)
    try {
      const res = await api.post("/api/posts/generate", {
        prompt,
        tone: Tone,
        generateImage: generatedImage,
      });

      const generated = {
        _id: Date.now().toString(),
        ...res.data.data,
        prompt,
        tone: Tone,
        createdAt: new Date().toISOString(),
        mediaUrl: res.data.data.imageUrl,
      };

      setGenerations((prev) => [generated, ...prev]);
      setactiveScheduler(generated);

      toast.success("Content generated!");
    }
    catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message)

    }
    finally {
      setLoading(false)
    }
  }

  const tones = ["Professional", "Casual", "Funny", "Enthusiastic", "Sarcastic", "Witty", "Inspirational", "Empathetic"]

  const handleSchedule = async () => {
    if (!activeScheduler) return;
    if (SelectedPlatForm.length === 0) {
      toast.error("select at least one platform")
      return;
    }
    if (!scheduleDate || !scheduleTime) {
      toast.error("Select date and time")
      return;
    }

    const scheduledFor = new Date(`${scheduleDate}T${scheduleTime}`).toISOString()
    setScheduling(true);

    try {
      await api.post("/api/posts", {
        content: activeScheduler.content,
        mediaUrl: activeScheduler.mediaUrl,
        mediaType: activeScheduler.mediaType,
        platforms: SelectedPlatForm,
        scheduledFor,
        status: "scheduled",
      },);

      toast.success("Ai Post scheduled!");
      setactiveScheduler(null)
      setSelectedPlatForm([]);
      setScheduleDate("")
      setScheduleTime("")

    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || error.message
      );
    } finally {
      setScheduling(false)

    }
  };

  const handleDeleteGeneration = async (id: string) => {
    try {
      await api.delete(`/api/posts/generations/${id}`);

      setGenerations((prev) => prev.filter((item) => item._id !== id));

      toast.success("Generation deleted");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to delete generation"
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20 animate-in fade-in duration-700">

      {/* Input Section */}
      <div className="space-y-6 text-center mt-20">

        <h1 className="text-3xl text-slate-700 tracking-tight">
          What should we create today?
        </h1>

        <div className="relative group">

          <textarea
            className="w-full px-6 py-6 bg-white border border-slate-300 rounded-xl
          text-slate-900 placeholder-slate-400 outline-none
          focus:border-slate-400 transition resize-none h-40"
            placeholder="Share your idea... (e.g. A post about the launch of our new eco-friendly coffee beans)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <div className="absolute bottom-4 right-2.5 flex items-center gap-3 text-sm">

            <button
              onClick={() => setGeneratedImage(!generatedImage)}
              className="flex items-center gap-3 bg-red-50 py-2 px-3 rounded-lg"
            >
              <span>AI Image</span>

              <div
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${generatedImage ? "bg-red-500" : "bg-slate-200"
                  }`}
              >
                <span
                  className={`pointer-events-none size-4 transform translate-y-0.5 rounded-full bg-white transition ${generatedImage ? "translate-x-4.5" : "translate-x-0.5"
                    }`}
                />
              </div>
            </button>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-2 px-4 py-2 rounded-lg"
            >
              {loading ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  Generate
                  <ArrowRightIcon className="size-4" />
                </>
              )}
            </button>

          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {tones.map((t) => (
            <button
              key={t}
              onClick={() => setTone(t)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all border ${Tone === t
                ? "bg-red-500 border-red-500 text-white"
                : ""
                }`}
            >
              {t}
            </button>
          ))}
        </div>



        {/* AI Generated Posts */}
        {generations?.length > 0 && (
          <div className="space-y-6 pt-12 border-t border-slate-100">

            <div className="flex items-center justify-between text-slate-600">

              <div className="flex items-center gap-2">
                <HistoryIcon className="size-5" />

                <h2 className="text-xl">
                  Recent Generations
                </h2>
              </div>

              <span className="text-sm text-slate-500 bg-slate-50 px-2">
                {generations.length} total
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

              {generations.map((gen) => (
                <div
                  key={gen._id}
                  className="group bg-white rounded-2xl border border-slate-100 p-5 hover:border-red-200 transition-all relative overflow-hidden"
                >
                  <div className="flex flex-col h-full space-y-4">

                    <div className="flex items-start justify-between">

                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-widest">
                          {new Date(gen.createdAt).toLocaleString()}
                        </span>

                        <div className="mt-2">
                          <span className="text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-md">
                            {gen.tone}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteGeneration(gen._id)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition"
                        title="Delete"
                      >
                        <Trash2Icon className="size-4" />
                      </button>

                    </div>

                    <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed flex-1">
                      {gen.content}
                    </p>

                    {gen.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-slate-50 bg-slate-50">
                        <img
                          src={gen.imageUrl}
                          alt="Gen"
                          className="w-full aspect-video object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => setactiveScheduler(gen)}
                        className="flex-1 bg-slate-100 hover:bg-red-500 hover:text-white text-slate-600 text-xs py-2.5 rounded-lg transition-all"
                      >
                        Schedule Post
                      </button>
                    </div>

                  </div>
                </div>
              ))}
              {generations.length == 0 && (
                <div className="flex flex-col items-center justify-center gap-2 py-12">
                  <Wand2Icon className='size-12 text-slate-400' />
                  <p className="text-center text-slate-500">No generations yet.</p>
                </div>
              )}
            </div>
          </div>
        )}


        {/* Scheduler Modal */}
        {activeScheduler && (
          <div className="fixed inset-0 min-h-screen z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">

              <div className="flex items-center justify-between px-8 py-4 border-b border-slate-100 bg-slate-50/30">
                <h3 className="text-slate-900">Schedule Generation</h3>

                <button
                  onClick={() => setactiveScheduler(null)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
                >
                  <XIcon className="size-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-4">

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                  <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
                    {activeScheduler.prompt}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                  <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
                    {activeScheduler.content}
                  </p>

                  {activeScheduler.imageUrl && (
                    <img
                      src={activeScheduler.imageUrl}
                      alt="preview"
                      className="w-full aspect-video object-cover rounded-xl border border-slate-200 shadow-sm"
                    />
                  )}
                </div>

              </div>

              <div className="p-8 bg-slate-50/50 border-t border-slate-50 space-y-8">

                {/* Options */}
                <div className="space-y-6">

                  <div>
                    <label className="block text-xs text-slate-600 uppercase tracking-widest mb-4">
                      Select Channels
                    </label>

                    <div className="flex flex-wrap gap-2">
                      {PLATFORMS.map((p) => {
                        const active = SelectedPlatForm.includes(p.id);

                        return (
                          <button
                            key={p.id}
                            onClick={() =>
                              setSelectedPlatForm((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((x) => x !== p.id)
                                  : [...prev, p.id]
                              )
                            }
                            className={`p-2.5 rounded-md border text-xs transition ${active
                              ? "bg-red-500 border-red-500 text-white"
                              : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
                              }`}
                          >
                            <p.icon className="size-4.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div className="relative">
                      <CalendarIcon className="size-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                      <input
                        type="date"
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-md text-slate-900 text-sm focus:outline-none transition-all"
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                      />
                    </div>

                    <div className="relative">
                      <ClockIcon className="size-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                      <input
                        type="time"
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-md text-slate-900 text-sm focus:outline-none transition-all"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                      />
                    </div>

                  </div>

                </div>
                <button
                  onClick={handleSchedule}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-md bg-slate-200 text-slate-700 hover:bg-red-500 hover:text-white transition"
                >
                  {scheduling ? (
                    <Loader2Icon className="size-4 animate-spin" />
                  ) : (
                    <TimerIcon className="size-4" />
                  )}
                  Schedule Post
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AiComposer
