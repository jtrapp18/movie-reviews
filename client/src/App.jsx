import { useState, useEffect, useContext, Suspense } from 'react';
import Header from '@components/layout/Header';
import Footer from '@components/layout/Footer';
import { Outlet } from 'react-router-dom';
import { getJSON } from '@helper';
import { UserContext } from '@context/userProvider';
import { WindowWidthContext } from '@context/windowSize';
import Loading from '@components/ui/Loading';
import { StyledMain } from '@styles';
import { useTheme } from '@context/themeProvider';
import ScrollToTop from '@components/routing/ScrollToTop';

function mergePosts(reviewsData, listsData) {
  const reviewPosts = Array.isArray(reviewsData) ? reviewsData : [];
  const listPosts = Array.isArray(listsData)
    ? listsData.map((list) => ({ ...list, kind: 'list' }))
    : [];
  return [...reviewPosts, ...listPosts].sort(
    (a, b) =>
      new Date(b.dateAdded || b.date_added || 0) -
      new Date(a.dateAdded || a.date_added || 0)
  );
}

function App() {
  const { isMobile } = useContext(WindowWidthContext);
  const [movies, setMovies] = useState(null);
  const [articles, setArticles] = useState(null);
  const [posts, setPosts] = useState(null);
  const [directors, setDirectors] = useState(null);
  const [lists, setLists] = useState(null);
  const [coreDataLoaded, setCoreDataLoaded] = useState(false);

  // Restore user from session so comments (and any other auth) work after refresh
  const { setUser } = useContext(UserContext);
  const { setTheme } = useTheme();
  useEffect(() => {
    const fetchUser = async () => {
      const user = await getJSON('check_session');
      if (user) {
        setUser(user);
        if (typeof user.darkMode === 'boolean') {
          setTheme(user.darkMode ? 'dark' : 'light');
        }
      }
    };
    fetchUser();
  }, [setUser, setTheme]);

  // Load core data independently so one slow endpoint does not hold the rest
  useEffect(() => {
    let cancelled = false;
    let reviewsData = null;
    let listsData = null;
    let pending = 5;

    const finishOne = () => {
      pending -= 1;
      if (!cancelled && pending === 0) {
        setCoreDataLoaded(true);
      }
    };

    const publishPosts = () => {
      if (reviewsData == null && listsData == null) return;
      setPosts(mergePosts(reviewsData, listsData));
    };

    const loadList = async (key, setter) => {
      try {
        const data = await getJSON(key);
        if (!cancelled) setter(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(`Error loading ${key}:`, err);
        if (!cancelled) setter([]);
      } finally {
        finishOne();
      }
    };

    loadList('movies', setMovies);
    loadList('articles', setArticles);
    loadList('directors', setDirectors);
    loadList('reviews', (data) => {
      reviewsData = data;
      publishPosts();
    });
    loadList('lists', (data) => {
      listsData = data;
      setLists(data);
      publishPosts();
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <ScrollToTop />
      <Header />
      <StyledMain isMobile={isMobile} style={{ flex: 1 }}>
        <Suspense fallback={<Loading />}>
          <Outlet
            context={{
              movies,
              setMovies,
              articles,
              setArticles,
              posts,
              setPosts,
              directors,
              setDirectors,
              lists,
              setLists,
              coreDataLoaded,
            }}
          />
        </Suspense>
      </StyledMain>
      <Footer />
      {/* <ThemeToggle /> */}
    </div>
  );
}

export default App;
