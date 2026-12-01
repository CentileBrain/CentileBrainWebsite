import './card-style.css';

import OpenInNewIcon from '@material-ui/icons/OpenInNew';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Card({ path, profileUrl, photo, name, title, eager }) {
    const [failedPhoto, setFailedPhoto] = useState(null);
    const showPortrait = photo && photo !== failedPhoto;
    const parts = name
        .replace(/^Dr\.\s+/, '')
        .trim()
        .split(/\s+/);
    const initials = [parts[0], parts.length > 1 ? parts[parts.length - 1] : '']
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase();
    const ProfileLink = profileUrl ? 'a' : Link;
    const destination = profileUrl ? { href: profileUrl } : { to: path };
    const hasProfile = Boolean(profileUrl || path);
    const Wrapper = hasProfile ? ProfileLink : 'article';
    const profileProps = hasProfile
        ? {
              ...destination,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `${name}, ${title} (opens in a new tab)`,
          }
        : {};

    return (
        <Wrapper
            {...profileProps}
            className={hasProfile ? 'team-card site-hover-card' : 'team-card'}
        >
            <div className="team-portrait" aria-hidden="true">
                <div className="team-portrait-reveal" data-scroll-reveal="">
                    {showPortrait ? (
                        <img
                            src={photo}
                            alt=""
                            loading={eager ? 'eager' : 'lazy'}
                            decoding="async"
                            onError={() => setFailedPhoto(photo)}
                        />
                    ) : (
                        <span className="team-portrait-fallback">{initials}</span>
                    )}
                </div>
            </div>
            <div className="team-card-details">
                <div
                    className={
                        hasProfile
                            ? 'team-card-copy site-card-caption'
                            : 'team-card-copy'
                    }
                >
                    <h2>{name}</h2>
                    <p>{title}</p>
                </div>
                {hasProfile && (
                    <span
                        className="team-card-action site-card-action"
                        aria-hidden="true"
                    >
                        <OpenInNewIcon fontSize="small" />
                    </span>
                )}
            </div>
        </Wrapper>
    );
}
