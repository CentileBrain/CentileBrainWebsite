import 'bootstrap/dist/css/bootstrap.css';
import './team-style.css';

import React from 'react';

import Header from '../Home/Header';
import Card from './Card';
import kevinYuPhoto from './photos/kevin-yu.jpg';

const photoBase = 'https://centilebrainwebsiteimage.s3.amazonaws.com/';

const team = [
    {
        path: '/sophia',
        name: 'Dr. Sophia Frangou',
        title: 'Neuroscientist',
        photo: photoBase + 'sophia.jpg',
    },
    {
        path: '/paul',
        name: 'Dr. Paul Thompson',
        title: 'Data Scientist',
        photo: photoBase + 'Paull.png',
    },
    {
        path: '/ruiyang',
        name: 'Dr. Ruiyang Ge',
        title: 'Data Scientist',
        photo: photoBase + 'ruiyang2.jpg',
    },
    {
        path: '/shalaila',
        name: 'Dr. Shalaila Haas',
        title: 'Neuroscientist',
        photo: photoBase + 'Shalaila.jpg',
    },
    {
        path: '/yuetong',
        name: 'Yuetong Yu',
        title: 'Data Scientist',
        photo: photoBase + 'yuetong.jpg',
    },
    {
        path: '/kdu',
        name: 'Kevin Du',
        title: 'Data Scientist',
        photo: photoBase + 'DU_Kevin.jpg',
    },
    {
        path: '/ali',
        name: 'Andrew Li',
        title: 'Data Scientist',
        photo: photoBase + 'LI_Andrew.jpg',
    },
    {
        profileUrl:
            'https://www.polyu.edu.hk/rs/people/research-assistant-professors/dr-kevin-yu/',
        name: 'Dr. Kevin Yu',
        title: 'Data Scientist',
        photo: kevinYuPhoto,
    },
    {
        path: '/faye',
        name: 'Faye New',
        title: 'Cognitive Neuroscientist',
        photo: photoBase + 'Faye.jpg',
    },
    {
        path: '/yixuan',
        name: 'Yi Xuan Qi',
        title: 'Computer Scientist',
        photo: photoBase + 'yixuan.jpg',
    },
    {
        name: 'Chuntong Gao',
        title: 'Computer Scientist',
        photo: photoBase + 'chuntong.jpg',
    },
    {
        path: '/shiyu',
        name: 'Shiyu Chen',
        title: 'Computer Scientist',
        photo: photoBase + 'shiyu.jpg',
    },
    {
        path: '/vera',
        name: 'Vera Fan',
        title: 'Data Scientist',
        photo: photoBase + 'vera.jpg',
    },
    {
        path: '/amirhossein',
        name: 'Dr. Amirhossein Modabbernia',
        title: 'Clinical Neuroscientist',
        photo: photoBase + 'Amirhossein.jpeg',
    },
];

export default function TeamPage() {
    return (
        <div className="team-page tool-page">
            <Header />
            <main className="team-container" aria-labelledby="team-heading">
                <header className="team-title site-heading">
                    <h1 id="team-heading">Our Team</h1>
                </header>
                <ul className="team-grid">
                    {team.map((member, index) => (
                        <li key={member.name}>
                            <Card {...member} eager={index < 3} />
                        </li>
                    ))}
                </ul>
            </main>
        </div>
    );
}
