import {
  Activity,
  CheckCircle2,
  Clock3,
  CalendarClock,
  Send,
  Share2,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";

interface DashboardStats {
  scheduled: number;
  published: number;
  connectedAccounts: number;
}

interface ActivityItem {
  _id: string;
  type: string;
  description: string;
  createdAt: string;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    scheduled: 0,
    published: 0,
    connectedAccounts: 0,
  });

  const [activities, setActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Dummy Posts
        const posts = [
          {
            id: 1,
            status: "scheduled",
          },
          {
            id: 2,
            status: "published",
          },
          {
            id: 3,
            status: "published",
          },
          {
            id: 4,
            status: "scheduled",
          },
        ];

        // Dummy Accounts
        const accounts = [
          {
            id: 1,
            platform: "Instagram",
            status: "connected",
          },
          {
            id: 2,
            platform: "LinkedIn",
            status: "connected",
          },
          {
            id: 3,
            platform: "Twitter",
            status: "disconnected",
          },
        ];

        // Dummy Activities
        const recentActivities: ActivityItem[] = [
          {
            _id: "1",
            type: "Published",
            description: "Instagram post published successfully.",
            createdAt: new Date().toISOString(),
          },
          {
            _id: "2",
            type: "Scheduled",
            description: "LinkedIn post scheduled for tomorrow.",
            createdAt: new Date().toISOString(),
          },
          {
            _id: "3",
            type: "Account",
            description: "Facebook account connected.",
            createdAt: new Date().toISOString(),
          },
        ];

        setStats({
          scheduled: posts.filter(
            (post) => post.status === "scheduled"
          ).length,

          published: posts.filter(
            (post) => post.status === "published"
          ).length,

          connectedAccounts: accounts.filter(
            (account) => account.status === "connected"
          ).length,
        });

        setActivities(recentActivities);
      } catch (error) {
        console.log(error);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      label: "Scheduled Posts",
      value: stats.scheduled,
      icon: CalendarClock,
      trend: "+2 Today",
    },

    {
      label: "Published Posts",
      value: stats.published,
      icon: CheckCircle2,
      trend: "All Time",
    },

    {
      label: "Connected Accounts",
      value: stats.connectedAccounts,
      icon: Share2,
      trend: "Active",
    },
  ];

  return (
    <div className="space-y-8">

      {/* Welcome Section */}

      <div>
        <h2 className="text-3xl font-bold text-slate-800">
          Good Morning 👋
        </h2>

        <p className="text-slate-500 mt-2">
          Here's what's happening with your social accounts today.
        </p>
      </div>

      {/* Stat Cards */}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className=" relative rounded-2xl border border-slate-200 bg-white p-6   hover:border-red-200   hover:bg-red-50/40  transition-all duration-300
              "
            >
              <div className="flex items-center justify-between mb-5">

                <div
                  className="
                    h-12
                    w-12
                    rounded-xl
                    bg-red-100
                    flex
                    items-center
                    justify-center
                  "
                >
                  <Icon className="w-6 h-6 text-red-500" />
                </div>

                <div
                  className="
                    absolute
                    top-5
                    right-5
                    flex
                    items-center
                    gap-1
                    text-xs
                    text-red-500
                  "
                >
                  <TrendingUp className="w-3 h-3" />
                  {card.trend}
                </div>
              </div>

              <h3
                className="
                  text-4xl
                  font-bold
                  text-slate-800
                  tabular-nums
                "
              >
                {card.value}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Activity Feed */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-100
            px-6
            py-4
          "
        >
          <h2 className="text-lg font-semibold text-slate-800">
            Recent Activity
          </h2>

          <span className="text-sm text-slate-500">
            {activities.length} events
          </span>
        </div>
              {activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6">
          <div className="size-14 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
            <Activity className="size-7 text-slate-400" />
          </div>

          <h4 className="text-lg font-medium text-slate-700">
            No Activity Yet
          </h4>

          <p className="text-sm text-slate-500 mt-2 text-center max-w-sm">
            Connect your social accounts and start scheduling posts to
            see your activity feed here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
            >
              <div className="size-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                <Send className="size-5 text-red-500" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-600">
                    {activity.status}
                  </span>

                  <span className="text-xs text-slate-500">
                    {new Date(activity.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="text-sm text-slate-700">
                  {activity.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

};

export default Dashboard;