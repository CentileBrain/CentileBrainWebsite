import { Col, Menu, Row } from 'antd';
import React from 'react';
import { Link, withRouter } from 'react-router-dom';

const MENU_ITEMS = [
    { key: 'home', label: 'Home', path: '/' },
    {
        key: 'explore',
        label: 'Explore CentileBrain',
        path: '/explore',
        related: ['/explore2'],
    },
    {
        key: 'model_repository',
        label: 'CentileBrain Models',
        path: '/model',
        related: ['/model2', '/tutorial', '/tutorial2', '/tutorial3'],
    },
    {
        key: 'brainAge',
        label: 'BrainAGE Models',
        path: '/brainAge_developmental',
        related: ['/brainAge_global', '/brainAge_network', '/tutorial4'],
    },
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
    }

    componentDidUpdate(previousProps) {
        if (
            this.state.showMobileMenu &&
            previousProps.location.pathname !== this.props.location.pathname
        ) {
            this.collapseMobileMenu();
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
        const { menuMode, showMobileMenu } = this.state;
        const { pathname } = this.props.location;
        const currentItem = MENU_ITEMS.find(
            ({ path, related = [] }) =>
                path === pathname || related.includes(pathname)
        );

        const menu = (
            <Menu
                mode={menuMode}
                id="nav"
                key="nav"
                selectedKeys={currentItem ? [currentItem.key] : []}
                onClick={this.collapseMobileMenu}
                style={{ borderBottom: 'none' }}
            >
                {MENU_ITEMS.map(item => (
                    <Menu.Item key={item.key}>
                        <Link
                            to={item.path}
                            target={item.newTab ? '_blank' : undefined}
                            rel={item.newTab ? 'noopener noreferrer' : undefined}
                            aria-current={
                                item.path === pathname && !item.newTab
                                    ? 'page'
                                    : undefined
                            }
                        >
                            {item.label}
                        </Link>
                    </Menu.Item>
                ))}
            </Menu>
        );

        return (
            <div id="header" className="header" onKeyDown={this.handleMenuKey}>
                {menuMode === 'inline' && (
                    <button
                        type="button"
                        ref={this.mobileMenuButton}
                        className="nav-phone-icon"
                        aria-label={
                            showMobileMenu
                                ? 'Close navigation menu'
                                : 'Open navigation menu'
                        }
                        aria-expanded={showMobileMenu}
                        aria-controls={showMobileMenu ? 'nav' : undefined}
                        onClick={this.toggleMobileMenu}
                    >
                        <span className="nav-phone-glyph" aria-hidden="true" />
                    </button>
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

export default withRouter(Header);
