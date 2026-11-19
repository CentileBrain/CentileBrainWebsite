import { Col, Menu, Row } from 'antd';
import React from 'react';
import { Link } from 'react-router-dom';

const MENU_ITEMS = [
    { key: 'home', label: 'Home', path: '/' },
    { key: 'explore', label: 'Explore CentileBrain', path: '/explore' },
    { key: 'model_repository', label: 'CentileBrain Models', path: '/model' },
    { key: 'brainAge', label: 'BrainAGE Models', path: '/brainAge_developmental' },
    { key: 'faq', label: 'FAQ', path: '/faq' },
    { key: 'eHarmonize', label: 'eHarmonize', path: '/eHarmonize', newTab: true },
    { key: 'publications', label: 'Publications', path: '/publications' },
    { key: 'team', label: 'Core Team', path: '/team' },
    { key: 'contact', label: 'Contact', path: '/contact' },
];

class Header extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            menuMode: 'horizontal',
            showMobileMenu: false,
            firstLoad: !sessionStorage.getItem('centileBrainHeaderShown'),
        };
        this.mobileMenuButton = React.createRef();
        this.toggleMobileMenu = this.toggleMobileMenu.bind(this);
        this.collapseMobileMenu = this.collapseMobileMenu.bind(this);
        this.handleMenuKey = this.handleMenuKey.bind(this);
        this.updateMenuMode = this.updateMenuMode.bind(this);
    }

    componentDidMount() {
        this.menuMedia = window.matchMedia('screen and (max-width:1200px)');
        this.updateMenuMode(this.menuMedia);
        this.menuMedia.addListener(this.updateMenuMode);

        if (this.state.firstLoad) {
            sessionStorage.setItem('centileBrainHeaderShown', 'true');
        }
    }

    componentWillUnmount() {
        this.menuMedia.removeListener(this.updateMenuMode);
    }

    updateMenuMode({ matches }) {
        this.setState(current => ({
            menuMode: matches ? 'inline' : 'horizontal',
            showMobileMenu: matches && current.showMobileMenu,
        }));
    }

    toggleMobileMenu() {
        this.setState(current => ({ showMobileMenu: !current.showMobileMenu }));
    }

    collapseMobileMenu() {
        this.setState({ showMobileMenu: false });
    }

    handleMenuKey(event) {
        if (event.key === 'Escape' && this.state.showMobileMenu) {
            this.collapseMobileMenu();
            this.mobileMenuButton.current.focus();
        }
    }

    render() {
        const { menuMode, showMobileMenu, firstLoad } = this.state;

        const headerStyles = `
            @keyframes fadeInSlideRight {
                0% {
                    opacity: 0;
                    transform: translateX(-20px);
                }
                100% {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            .ant-menu-item a, 
            .ant-menu-item a:hover,
            .ant-menu-item a:visited,
            .ant-menu-item span {
                text-decoration: none !important;
                color: inherit !important; 
            }

            .nav-animate-enter {
                animation: fadeInSlideRight 0.8s ease-out forwards;
                opacity: 0;
            }
        `;

        const menu = (
            <Menu
                mode={menuMode}
                id="nav"
                key="nav"
                onClick={this.collapseMobileMenu}
                style={{ borderBottom: 'none' }}
            >
                {MENU_ITEMS.map((item, index) => {
                    const shouldAnimate = firstLoad && menuMode === 'horizontal';
                    
                    const animationStyle = shouldAnimate
                        ? { animationDelay: `${index * 0.1}s` }
                        : { opacity: 1 };

                    const className = shouldAnimate ? 'nav-animate-enter' : '';

                    const linkComponent = (
                        <Link
                            to={item.path}
                            target={item.newTab ? '_blank' : undefined}
                            rel={item.newTab ? 'noopener noreferrer' : undefined}
                            style={{ display: 'block', color: 'inherit' }}
                        >
                            {item.label}
                        </Link>
                    );

                    return (
                        <Menu.Item key={item.key}>
                            <div className={className} style={animationStyle}>
                                {linkComponent}
                            </div>
                        </Menu.Item>
                    );
                })}
            </Menu>
        );

        return (
            <div id="header" className="header" onKeyDown={this.handleMenuKey}>
                <style>{headerStyles}</style>
                {menuMode === 'inline' && (
                    <button
                        type="button"
                        ref={this.mobileMenuButton}
                        className="nav-phone-icon"
                        aria-label={showMobileMenu ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={showMobileMenu}
                        aria-controls={showMobileMenu ? 'nav' : undefined}
                        onClick={this.toggleMobileMenu}
                    />
                )}
                {menuMode === 'inline' && showMobileMenu && menu}
                <Row>
                    <Col
                        xxl={24}
                        xl={24}
                        lg={24}
                        md={24}
                        sm={0}
                        xs={0}
                        offset={0}
                        style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <div className="header-meta">
                            {menuMode === 'horizontal' ? (
                                <div id="menu">{menu}</div>
                            ) : null}
                        </div>
                    </Col>
                </Row>
            </div>
        );
    }
}

export default Header;
