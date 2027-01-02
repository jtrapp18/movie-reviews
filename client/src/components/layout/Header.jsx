import { useContext, useState } from 'react';
import { NavLink } from 'react-router-dom';
import NavBar from './NavBar';
import MobileNavBar from './MobileNavBar';
import { WindowWidthContext } from '@context/windowSize';
import Headroom from 'react-headroom';
import styled from 'styled-components';
import Logo from '@components/ui/Logo';
import { UserContext } from '@context/userProvider';

const StyledHeader = styled.div`
  width: 100%;
  height: var(--height-header);
  margin: 0;
  display: flex;
  justify-content: space-between;
  background: var(--background-secondary);
  border-bottom: 1px solid rgba(0, 17, 61, 0.1);
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.02);
  padding-top: 1.5%;
  padding-bottom: 0.5%;
  padding-right: clamp(1rem, 4vw, 3.5rem);
  padding-left: clamp(0.75rem, 3vw, 2.75rem);
  align-items: end;
  position: relative;
`;

const LeftSection = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.7rem;
  z-index: 1;
  min-width: 0;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  z-index: 1;
`;

const HeaderTitle = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 0.3rem;
  transform: none;
  z-index: 1;
  min-width: 0;

  h1 {
    font-family: 'Caveat', cursive, 'Brush Script MT', 'Lucida Handwriting', sans-serif;
    font-size: clamp(1.1rem, 2.3vw, 1.5rem);
    font-weight: 500;
    margin: 0;
    line-height: 1.18;
    transform: rotate(-1deg);
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
    white-space: nowrap;
  }

  .subtitle {
    font-family: inherit;
    font-size: clamp(0.6rem, 1.35vw, 0.75rem);
    color: var(--cinema-maroon);
    margin: 0;
    line-height: 1.2;
    font-weight: 400;
    font-style: italic;
    white-space: nowrap;
  }
`;

/** Tablet: single home control wrapping the wordmark (clapperboard hidden). */
const BrandTitleLink = styled(NavLink)`
  text-decoration: none;
  color: inherit;
  min-width: 0;
  display: flex;
  align-items: flex-end;
  z-index: 1;

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const titleContent = (
  <>
    <h1>James Trapp</h1>
    <div className="subtitle">Film Criticism & Analysis</div>
  </>
);

const Header = () => {
  const { isMobile, isTablet } = useContext(WindowWidthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useContext(UserContext);

  return (
    <Headroom pin={mobileMenuOpen} style={{ zIndex: mobileMenuOpen ? 10050 : 900 }}>
      <StyledHeader>
        <LeftSection>
          {!isTablet && <Logo />}
          {isTablet ? (
            <BrandTitleLink to="/" aria-label="Home">
              <HeaderTitle>{titleContent}</HeaderTitle>
            </BrandTitleLink>
          ) : (
            <HeaderTitle>{titleContent}</HeaderTitle>
          )}
        </LeftSection>
        <RightSection>
          {isMobile ? (
            <MobileNavBar isOpen={mobileMenuOpen} onOpenChange={setMobileMenuOpen} />
          ) : (
            <NavBar />
          )}
        </RightSection>
      </StyledHeader>
    </Headroom>
  );
};

export default Header;
