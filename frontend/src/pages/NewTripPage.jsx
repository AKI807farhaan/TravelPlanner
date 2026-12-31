import { useNavigate } from "react-router-dom";
import { createTrip } from "../services/api.js";
import TripForm from "../components/TripForm.jsx";

const NEW_TRIP_DRAFT_KEY = "travelplanner:new-trip-draft";

export default function NewTripPage() {
  const navigate = useNavigate();

  async function handleSubmit(trip) {
    const created = await createTrip(trip);
    navigate(`/trips/${created.id}`);
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">New trip</h1>
      <TripForm
        submitLabel="Create trip"
        onSubmit={handleSubmit}
        cancelTo="/"
        draftKey={NEW_TRIP_DRAFT_KEY}
      />
    </div>
  );
}
