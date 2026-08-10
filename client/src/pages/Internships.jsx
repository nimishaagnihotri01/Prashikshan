import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, MapPin, Timer, WalletCards } from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { Alert, Badge, Button, Card, PageShell, SearchBar, SelectControl, VerificationBadge } from "../components/ui.jsx";

function Internships() {
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("all");
  const [verification, setVerification] = useState("all");

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const response = await api.get("/api/internships");
        setInternships(response.data.internships || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load internships."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchInternships();
  }, []);

  const locations = useMemo(() => {
    const uniqueLocations = [...new Set(internships.map((item) => item.location).filter(Boolean))];
    return [
      { value: "all", label: "All locations" },
      ...uniqueLocations.map((item) => ({ value: item, label: item })),
    ];
  }, [internships]);

  const filteredInternships = useMemo(() => {
    const query = search.toLowerCase();

    return internships.filter((internship) => {
      const matchesSearch = [
        internship.title,
        internship.company,
        internship.description,
        internship.location,
        ...(internship.skillsRequired || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
      const matchesLocation = location === "all" || internship.location === location;
      const matchesVerification =
        verification === "all" ||
        (verification === "verified" && internship.createdBy?.verificationStatus === "VERIFIED");

      return matchesSearch && matchesLocation && matchesVerification;
    });
  }, [internships, location, search, verification]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Opportunities"
        title="Internships"
        description="Browse internships posted by company partners and open the details to apply."
      />

      {isLoading && <LoadingSpinner label="Loading internships..." />}
      {error && <Alert type="error">{error}</Alert>}

      {!isLoading && !error && (
        <>
          <Card hover={false} className="mb-6 flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search title, company, skill"
              className="lg:max-w-md"
            />
            <SelectControl
              label="Filter by location"
              value={location}
              onChange={setLocation}
              options={locations}
            />
            <SelectControl
              label="Filter by verification"
              value={verification}
              onChange={setVerification}
              options={[
                { value: "all", label: "All companies" },
                { value: "verified", label: "Verified companies" },
              ]}
            />
          </Card>

          {filteredInternships.length === 0 ? (
            <EmptyState
              title="No internships available"
              message="Try adjusting your search or filters. Company listings will appear here when published."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredInternships.map((internship) => (
                <Card key={internship._id} className="flex min-h-full flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-cyan-200 ring-1 ring-white/10">
                      <BriefcaseBusiness className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <VerificationBadge
                      role="COMPANY"
                      status={internship.createdBy?.verificationStatus}
                      verifiedBy={internship.createdBy?.verifiedBy}
                      verifiedAt={internship.createdBy?.verifiedAt}
                    />
                  </div>
                  <div className="mt-4">
                    <Badge tone="accent">{internship.company}</Badge>
                  </div>
                  <h2 className="mt-5 text-xl font-bold text-slate-950">{internship.title}</h2>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
                    {internship.description}
                  </p>

                  <div className="mt-5 grid gap-3 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-highlight" aria-hidden="true" />
                      {internship.location}
                    </span>
                    <span className="flex items-center gap-2">
                      <Timer className="h-4 w-4 text-highlight" aria-hidden="true" />
                      {internship.duration}
                    </span>
                    <span className="flex items-center gap-2">
                      <WalletCards className="h-4 w-4 text-highlight" aria-hidden="true" />
                      {internship.stipend}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {internship.skillsRequired?.slice(0, 4).map((skill) => (
                      <Badge key={skill} tone="default">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <Button as={Link} to={`/internships/${internship._id}`} className="mt-6 w-full" icon={ArrowRight}>
                    View Details
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}

export default Internships;
