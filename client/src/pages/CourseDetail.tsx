import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCourseDetail } from "../services/service";
import { formatTimeSlot } from "../utils/timeFormat";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Calendar,
  Award,
  Star,
  Users,
  Mail,
  Loader2,
  AlertCircle,
  MessageCircle,
} from "lucide-react";

// Types
interface Student {
  id: string;
  name: string;
  email: string;
  scheduledDay: string;
  timeSlot: string;
  sessionsCompleted: number;
  totalSessions: number;
  status: "active" | "completed" | "dropped";
  enrolledDate: string;
}

interface CourseDetailData {
  _id: string;
  skillName: string;
  category: string;
  description: string;
  experienceLevel: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  creditsPerSession: number;
  sessionDuration: number;
  totalSessions: number;
  availableDays: string[];
  availableTimeSlots: string[];
  totalCredits: number;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  students: Student[];
}

interface ApiBooking {
  _id: string;
  requesterId: { _id: string; name: string; email: string } | null;
  sessionDate: string | string[];
  timeSlot: string;
  totalSessionsBooked: number;
  status: string;
  createdAt: string;
}



const levelColors: Record<string, string> = {
  Beginner: "bg-green-500/20 text-green-400 border-green-500/30",
  Intermediate: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Advanced: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  Expert: "bg-red-500/20 text-red-400 border-red-500/30",
};

const statusBadge: Record<string, string> = {
  active: "bg-green-500/20 text-green-400 border-green-500/30",
  completed: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  dropped: "bg-red-500/20 text-red-400 border-red-500/30",
};

const CourseDetail = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourseDetail = async () => {
      if (!courseId) {
        setError("No booking ID provided.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const data = await getCourseDetail(courseId);

        const statusMap: Record<string, "active" | "completed" | "dropped"> = {
          CONFIRMED: "active",
          COMPLETED: "completed",
          CANCELLED: "dropped",
        };

        const offering = data.offering;

        const courseDetail: CourseDetailData = {
          _id: offering._id,
          skillName: offering.skillName,
          category: offering.category,
          description: offering.description,
          experienceLevel: offering.experienceLevel,
          creditsPerSession: offering.creditsPerSession,
          sessionDuration: offering.sessionDuration,
          totalSessions: offering.totalSessions,
          availableDays: offering.availableDays,
          availableTimeSlots: offering.availableTimeSlots,
          totalCredits: offering.totalCredits,
          rating: offering.rating,
          reviewCount: offering.reviewCount,
          isActive: offering.isActive,
          students: (data.bookings ?? []).map((booking: ApiBooking) => ({
            id: booking._id,
            name: booking.requesterId?.name ?? "Unknown",
            email: booking.requesterId?.email ?? "",
            scheduledDay: (() => {
              const raw = Array.isArray(booking.sessionDate)
                ? booking.sessionDate[0] ?? ""
                : booking.sessionDate;
              const d = new Date(raw);
              return isNaN(d.getTime())
                ? raw
                : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            })(),
            timeSlot: booking.timeSlot,
            sessionsCompleted:
              booking.status === "COMPLETED" ? booking.totalSessionsBooked : 0,
            totalSessions: booking.totalSessionsBooked,
            status: statusMap[booking.status] ?? "active",
            enrolledDate: new Date(booking.createdAt).toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric", year: "numeric" }
            ),
          })),
        };

        setCourse(courseDetail);
      } catch (err) {
        console.error("Error fetching course details:", err);
        setError("Failed to load course details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetail();
  }, [courseId]);

  // ---------- Loading State ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-yellow-400 animate-spin" />
          <p className="text-gray-400 text-lg">Loading course details…</p>
        </div>
      </div>
    );
  }

  // ---------- Error State ----------
  if (error || !course) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-gray-900 border-2 border-red-500/30 rounded-xl p-8 text-center">
          <AlertCircle className="w-14 h-14 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-red-400 mb-2">
            Something went wrong
          </h2>
          <p className="text-gray-400 mb-6">
            {error || "Course not found."}
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-6 py-3 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const students = course.students;

  // ---------- Main View ----------
  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="border-b border-yellow-400/20 bg-black sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold text-yellow-400">
              SkillSwap
            </Link>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* -------- Course Info Card -------- */}
        <div className="bg-gradient-to-br from-black via-gray-900 to-black rounded-xl border-2 border-yellow-500/30 overflow-hidden mb-8">
          <div className="h-1 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500" />
          <div className="p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              {/* Left */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 p-0.5 flex-shrink-0">
                    <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-yellow-500" />
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">{course.category}</p>
                    <h1 className="text-2xl sm:text-3xl font-bold text-yellow-400">
                      {course.skillName}
                    </h1>
                  </div>
                </div>

                <p className="text-gray-400 mb-4 max-w-2xl">
                  {course.description}
                </p>

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      levelColors[course.experienceLevel] || ""
                    }`}
                  >
                    {course.experienceLevel}
                  </span>
                  {course.isActive ? (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                      Active
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-500/20 text-gray-400 border border-gray-500/30">
                      Inactive
                    </span>
                  )}
                </div>

                {/* Stats Row */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                  <div className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-yellow-400 font-bold">
                      {course.rating.toFixed(1)}
                    </span>
                    <span className="text-gray-500">
                      ({course.reviewCount} reviews)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-yellow-500" />
                    <span>{students.length} students</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    <span>{course.sessionDuration} min / session</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-yellow-500" />
                    <span>{course.totalSessions} sessions</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-yellow-500" />
                    <span>
                      {course.creditsPerSession} credits / session
                    </span>
                  </div>
                </div>
              </div>

              {/* Right — Schedule Overview */}
              <div className="lg:w-72 flex-shrink-0 bg-black/60 border border-yellow-500/20 rounded-lg p-5">
                <h3 className="text-yellow-400 font-semibold mb-3 text-sm uppercase tracking-wider">
                  Schedule
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Available Days</p>
                    <div className="flex flex-wrap gap-1.5">
                      {course.availableDays.map((day) => (
                        <span
                          key={day}
                          className="px-2 py-0.5 rounded text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/30"
                        >
                          {day[0].toUpperCase() + day.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Time Slots</p>
                    <div className="flex flex-col gap-1.5">
                      {course.availableTimeSlots.map((slot) => (
                        <span
                          key={slot}
                          className="px-2 py-0.5 rounded text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/30"
                        >
                          {formatTimeSlot(slot)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-yellow-500/20">
                    <p className="text-gray-500 text-xs mb-1">Total Credits</p>
                    <p className="text-yellow-400 font-bold text-lg">
                      {course.totalCredits}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* -------- Enrolled Students Section -------- */}
        <div className="bg-gradient-to-br from-black via-gray-900 to-black rounded-xl border-2 border-yellow-500/30 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500" />
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-yellow-400 flex items-center gap-2">
                <Users className="w-6 h-6" />
                Enrolled Students
              </h2>
              <span className="text-sm text-gray-400">
                {students.length} student{students.length !== 1 ? "s" : ""}
              </span>
            </div>

            {students.length === 0 ? (
              /* ---------- Empty State ---------- */
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-24 h-24 rounded-full bg-yellow-500/10 flex items-center justify-center mb-4">
                  <Users className="w-12 h-12 text-yellow-500" />
                </div>
                <h3 className="text-xl font-bold text-yellow-400 mb-2">
                  No students enrolled
                </h3>
                <p className="text-gray-400 mb-6 max-w-sm">
                  No one has signed up for this course yet. Share it to attract
                  learners!
                </p>
                <Link
                  to="/dashboard"
                  className="px-6 py-3 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition-all"
                >
                  Back to Dashboard
                </Link>
              </div>
            ) : (
              /* ---------- Students Table ---------- */
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-yellow-500/20">
                      <th className="pb-3 pr-4 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                        Student
                      </th>
                      <th className="pb-3 pr-4 text-xs uppercase tracking-wider text-gray-500 font-semibold hidden sm:table-cell">
                        Email
                      </th>
                      <th className="pb-3 pr-4 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                        Schedule
                      </th>
                      <th className="pb-3 pr-4 text-xs uppercase tracking-wider text-gray-500 font-semibold hidden md:table-cell">
                        Time Slot
                      </th>
                      <th className="pb-3 pr-4 text-xs uppercase tracking-wider text-gray-500 font-semibold hidden lg:table-cell">
                        Progress
                      </th>
                      <th className="pb-3 pr-4 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                        Status
                      </th>
                      <th className="pb-3 text-xs uppercase tracking-wider text-gray-500 font-semibold hidden md:table-cell">
                        Enrolled
                      </th>
                      <th className="pb-3 text-xs uppercase tracking-wider text-gray-500 font-semibold text-center">
                        Chat
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-yellow-500/10">
                    {students.map((student) => {
                      const progress = Math.round(
                        (student.sessionsCompleted / student.totalSessions) *
                          100
                      );
                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-yellow-500/5 transition-colors"
                        >
                          {/* Name */}
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                                <span className="text-yellow-400 font-bold text-sm">
                                  {student.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </span>
                              </div>
                              <span className="text-white font-medium text-sm whitespace-nowrap">
                                {student.name}
                              </span>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="py-4 pr-4 hidden sm:table-cell">
                            <a
                              href={`mailto:${student.email}`}
                              className="text-gray-400 hover:text-yellow-400 text-sm flex items-center gap-1.5 transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              {student.email}
                            </a>
                          </td>

                          {/* Schedule Day */}
                          <td className="py-4 pr-4">
                            <span className="px-2 py-0.5 rounded text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
                              {student.scheduledDay}
                            </span>
                          </td>

                          {/* Time Slot */}
                          <td className="py-4 pr-4 hidden md:table-cell">
                            <span className="text-gray-300 text-sm">
                              {formatTimeSlot(student.timeSlot)}
                            </span>
                          </td>

                          {/* Progress */}
                          <td className="py-4 pr-4 hidden lg:table-cell">
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-yellow-500 rounded-full transition-all"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <span className="text-gray-400 text-xs whitespace-nowrap">
                                {student.sessionsCompleted}/
                                {student.totalSessions}
                              </span>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-4 pr-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${
                                statusBadge[student.status] || ""
                              }`}
                            >
                              {student.status}
                            </span>
                          </td>

                          {/* Enrolled Date */}
                          <td className="py-4 hidden md:table-cell">
                            <span className="text-gray-500 text-sm">
                              {student.enrolledDate}
                            </span>
                          </td>

                          {/* Chat */}
                          <td className="py-4 text-center">
                            <button
                              onClick={() => navigate(`/chat/${student.id}`)}
                              title={`Chat with ${student.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 hover:text-yellow-300 transition-colors"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseDetail;
