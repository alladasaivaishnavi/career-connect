import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getApplicantsByJob } from "../../services/recruiterService";
import { useAuth } from "../../context/AuthContext";
import UpdateApplicationStatus from "./UpdateApplicationStatus";

const baseUrl = import.meta.env.VITE_BASE_URL || "https://career-connect-1-nn4u.onrender.com";
// ApplicantList component displays a list of applicants for a specific job posting. It fetches the applicants from the backend based on the job ID from the URL parameters and listens for real-time updates on new applications or status changes via WebSocket. The component uses React hooks for state management and side effects, and it provides feedback to the user through toast notifications for any errors encountered during data fetching.
const ApplicantList = () => {
  const { jobId } = useParams();
  const [list, setList] = useState([]);
  const { socket } = useAuth();
  const refresh = () => getApplicantsByJob(jobId).then(setList).catch(() => setList([]));
  // Fetches the list of applicants for the specified job ID and updates the state. It also sets up WebSocket listeners for real-time updates on new applications or status changes, refreshing the list accordingly. The component cleans up the listeners when unmounted or when the job ID changes.
  useEffect(() => { refresh(); }, [jobId]);
  // Sets up WebSocket listeners for real-time updates on new applications or status changes. If the event pertains to the current job ID, it refreshes the applicant list. The listeners are cleaned up when the component is unmounted or when the job ID changes.
  useEffect(() => {
    if (!socket) return;
    const onLiveEvent = (payload) => {
      if (!payload?.jobId || payload.jobId === jobId) refresh();
      else refresh();
    };
    socket.on("application:new", onLiveEvent);
    socket.on("application:statusUpdated", onLiveEvent);
    return () => {
      socket.off("application:new", onLiveEvent);
      socket.off("application:statusUpdated", onLiveEvent);
    };
  }, [socket, jobId]);
  return (
    <div className="container py-4">
      <h4>Applicants</h4>
      {list.map((a) => (
        <div className="card p-3 mb-2" key={a._id}>
          <div className="fw-semibold">{a.candidate?.name} ({a.candidate?.email})</div>
          {a.candidate?.skills?.length > 0 && (
            <div className="text-muted small mt-1">Skills: {a.candidate.skills.join(", ")}</div>
          )}
          {a.candidate?.resume && (
            <a
              className="d-inline-block mt-2"
              href={`${baseUrl}${a.candidate.resume}`}
              target="_blank"
              rel="noreferrer"
            >
              View PDF Resume
            </a>
          )}
          {a.candidate?.videoResume && (
            <div className="mt-3">
              <div className="small text-muted mb-1">Video Resume</div>
              <video
                className="w-100 rounded"
                controls
                src={`${baseUrl}${a.candidate.videoResume}`}
                style={{ maxHeight: "320px" }}
              />
            </div>
          )}
          <div className="mt-3">
            <UpdateApplicationStatus application={a} onDone={refresh} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ApplicantList;
