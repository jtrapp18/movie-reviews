import styled from 'styled-components';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { StyledNavLink, StyledLink } from '@styles';
import { scrollToTop } from '@helper';
import { useAccountActions } from '@utils/account';

const StyledMobileMenu = styled(StyledLink)`
  color: var(--background-secondary);

  &:hover {
    color: var(--background-tertiary);
  }
`;

const StyledMobileLink = styled(StyledNavLink)`
  color: var(--background-secondary);

  &.active {
    color: var(--background);
  }

  &:hover {
    color: var(--background-tertiary);
  }
`;
const StyledDiv = styled.div`
  height: var(--height-header);
  position: relative;
  background: white;
  display: flex;
`;
const LinkContainer = styled.div`
  position: fixed;
  top: calc(var(--height-header) + 3px);
  height: calc(100vh - var(--height-header) - 3px);
  height: calc(100dvh - var(--height-header) - 3px);

  left: 0;
  z-index: 9999;
  width: 100vw;
  text-decoration: none;
  text-align: right;
  background: var(--secondary);
  display: flex;
  flex-direction: column;
  overflow: hidden; /* Ensures smooth animation */
  transform-origin: top; /* Animation starts at the top */
  transform: scaleY(0); /* Initially collapsed */
  transition: transform 0.3s ease-in-out; /* Smooth fold-out animation */

  a {
    flex: 1 1 0;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: clamp(1.5rem, 3vw, 1.75rem);
  }

  &.open {
    transform: scaleY(1); /* Fully expanded */
  }

  &.closed {
    transform: scaleY(0); /* Fully collapsed */
  }
`;

const HamburgerButton = styled.button`
  display: none;
  background: transparent;
  border: none;
  cursor: pointer;
  z-index: 1000;
  position: absolute; /* Position it within the header */
  right: 0;
  bottom: 0;
  width: 40px;
  height: 30px;

  @media (max-width: 768px) {
    display: block;
  }

  &.open {
    span:first-child {
      transform: rotate(45deg) translate(5px, 5px);
      width: 30px;
    }

    span:last-child {
      transform: rotate(-45deg) translate(4px, -4px);
      width: 30px;
    }
  }

  span {
    display: block;
    height: 3px;
    background-color: var(--primary);
    border-radius: 2px;
    transition: all 0.3s ease;
    position: absolute;
    right: 0; /* Align lines to the right */
  }

  span:first-child {
    width: 30px; /* Longer top line */
    top: 7px;
  }

  span:last-child {
    width: 20px; /* Shorter bottom line */
    top: 20px;
  }
`;

function lockPageScroll() {
  const html = document.documentElement;
  const body = document.body;
  const root = document.getElementById('root');
  const previous = {
    html: html.style.overflow,
    body: body.style.overflow,
    root: root ? root.style.overflowY : '',
  };

  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  if (root) root.style.overflowY = 'hidden';

  return () => {
    html.style.overflow = previous.html;
    body.style.overflow = previous.body;
    if (root) root.style.overflowY = previous.root;
  };
}

const MobileNavBar = ({ isOpen, onOpenChange }) => {
  const { user, handleAccount } = useAccountActions();
  const cardRef = useRef(null);

  const closeMenu = () => {
    onOpenChange(false);
  };

  const toggleMenu = () => {
    onOpenChange(!isOpen);
  };

  const handleClick = () => {
    scrollToTop();
    closeMenu();
  };

  const handleAccountClick = () => {
    handleAccount(() => {
      closeMenu();
    });
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    return lockPageScroll();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeIfDesktop = () => {
      if (window.innerWidth > 768) onOpenChange(false);
    };

    window.addEventListener('resize', closeIfDesktop);
    return () => window.removeEventListener('resize', closeIfDesktop);
  }, [isOpen, onOpenChange]);

  const menu = (
    <LinkContainer className={isOpen ? 'open' : 'closed'}>
      <StyledMobileLink to="/" className="nav-link" onClick={handleClick}>
        Home
      </StyledMobileLink>
      <StyledMobileLink to="/search_movies" className="nav-link" onClick={handleClick}>
        Search Movies
      </StyledMobileLink>
      <StyledMobileLink to="/directors" className="nav-link" onClick={handleClick}>
        Directors
      </StyledMobileLink>
      <StyledMobileLink to="/lists" className="nav-link" onClick={handleClick}>
        Lists
      </StyledMobileLink>
      <StyledMobileLink to="/about" className="nav-link" onClick={handleClick}>
        About
      </StyledMobileLink>
      {user && (
        <StyledMobileLink to="/account" className="nav-link" onClick={handleClick}>
          Account
        </StyledMobileLink>
      )}
      <StyledMobileMenu to="/" className="nav-link" onClick={handleAccountClick}>
        {user ? 'Logout' : 'Login'}
      </StyledMobileMenu>
    </LinkContainer>
  );

  return (
    <StyledDiv ref={cardRef}>
      {createPortal(menu, document.body)}
      <HamburgerButton
        className={isOpen ? 'open' : ''}
        onClick={toggleMenu}
        aria-label="Toggle Menu"
        aria-expanded={isOpen}
      >
        <span></span>
        <span></span>
      </HamburgerButton>
    </StyledDiv>
  );
};

export default MobileNavBar;
