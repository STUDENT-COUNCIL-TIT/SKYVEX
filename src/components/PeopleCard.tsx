"use client";

import { TiltedHoloCard } from "@/components/crew/TiltedHoloCard";
import type { PersonProfile } from "@/data/people";

interface PeopleCardProps {
  profile: PersonProfile;
  includeBio?: boolean;
  onInspectBio?: (profile: PersonProfile) => void;
}

export function PeopleCard({
  profile,
  includeBio = false,
  onInspectBio,
}: PeopleCardProps) {
  const photoSrc = profile.photo.startsWith("/")
    ? profile.photo
    : `/${profile.photo}`;

  const isJudge = profile.category.toLowerCase() === "judge";
  const accent = isJudge ? "#ff8a3d" : "#2f7bff";

  return (
    <TiltedHoloCard
      accent={accent}
      maxTilt={7}
      dataPreviewSrc={photoSrc}
      dataPreviewLabel={`${profile.category.toUpperCase()} // ${profile.name.toUpperCase()}`}
      className="people-card people-card--holo"
    >
      <article className="people-card-inner">
        <div className="people-card-photo">
          <img src={photoSrc} alt={profile.name} loading="lazy" decoding="async" />
          <span className="people-photo-scan" aria-hidden="true" />
        </div>
        <div className="people-card-details">
          <p className="people-category">{profile.category}</p>
          <h3>{profile.name}</h3>
          <p className="people-designation">{profile.designation}</p>
          <p className="people-organization">{profile.organization}</p>
          {includeBio && profile.bio ? (
            <p className="people-bio">{profile.bio}</p>
          ) : null}

          <div className="people-card-actions">
            {profile.bio && onInspectBio ? (
              <button
                type="button"
                className="people-dossier-btn"
                data-magnetic="true"
                onClick={() => onInspectBio(profile)}
              >
                Read dossier <span aria-hidden="true">→</span>
              </button>
            ) : null}
            {profile.linkedin ? (
              <a
                className="people-linkedin"
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic="true"
                aria-label={`${profile.name} on LinkedIn`}
              >
                LinkedIn ↗
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </TiltedHoloCard>
  );
}
