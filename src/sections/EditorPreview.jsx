import { Code2, Users, MessageSquare, Terminal, Zap } from "lucide-react";

function EditorPreview() {
  const items = [
    { icon: Code2, title: "Live Code Editor", desc: "Edit the same code with your teammates." },
    { icon: Users, title: "Team Presence", desc: "See who's online and actively coding." },
    { icon: MessageSquare, title: "Instant Chat", desc: "Discuss ideas while coding together." },
    { icon: Terminal, title: "Code Execution", desc: "Run your programs and see results." },
  ];

  return (
    <section id="editor-preview" className="max-w-7xl mx-auto px-6 py-20">

      <div className="text-center mb-14">
        <p className="section-tag">ONE POWERFUL WORKSPACE</p>
        <h2 className="section-title">
          Everything in <span className="gradient-text">One Place</span>
        </h2>
        <p className="section-description">
          All the tools you need to collaborate and create without switching platforms.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass-card feature-card">
            <div className="icon-box">
              <Icon size={26} />
            </div>
            <h3 className="text-lg font-semibold mt-5">{title}</h3>
            <p className="text-gray-400 text-sm leading-6 mt-3">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 glass-card p-8 md:p-12 rounded-3xl grid md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="section-tag">BUILT FOR TEAMS</span>
          <h3 className="text-3xl font-bold mt-5 leading-tight">
            Your entire coding environment, working together.
          </h3>
          <p className="text-gray-400 mt-5 leading-7">
            Collaborate in shared workspaces, track contributions,
            communicate instantly and keep your projects organized.
          </p>
          <div className="flex gap-3 mt-7 items-center text-violet-300">
            <Zap size={19} />
            <span className="text-sm">Designed for seamless collaboration</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#080b19] p-6">
          <div className="flex justify-between items-center mb-7">
            <span className="font-semibold">Development Room</span>
            <span className="text-green-400 text-xs">● Active</span>
          </div>

          {[
            { name: "Alice", role: "Editing code", color: "bg-violet-500" },
            { name: "Bob", role: "Reviewing code", color: "bg-blue-500" },
            { name: "Charlie", role: "Online", color: "bg-green-500" },
          ].map((user) => (
            <div key={user.name} className="flex items-center justify-between py-4 border-b border-white/5">
              <div className="flex gap-3 items-center">
                <div className={`w-9 h-9 rounded-full ${user.color} flex items-center justify-center font-semibold text-sm`}>
                  {user.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.role}</p>
                </div>
              </div>
              <span className="w-2 h-2 rounded-full bg-green-400" />
            </div>
          ))}

          <div className="mt-6 flex justify-between text-xs text-gray-500">
            <span>3 collaborators</span>
            <span>Shared workspace</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EditorPreview;