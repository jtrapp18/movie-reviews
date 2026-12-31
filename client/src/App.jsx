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

function App() {
  const { isMobile } = useContext(WindowWidthContext);
  const [movies, setMovies] = useState([]);
  const [articles, setArticles] = useState([]);
  const [posts, setPosts] = useState([]);
  const [directors, setDirectors] = useState([]);
  const [lists, setLists] = useState([]);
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

  // Load core data early so Home, Articles, Directors feel instant
  useEffect(() => {
    const fetchMovies = async () => getJSON('movies');
    const fetchReviews = async () => getJSON('reviews');
    const fetchArticles = async () => getJSON('articles');
    const fetchDirectors = async () => getJSON('directors');
    const fetchLists = async () => getJSON('lists');

    const loadAll = async () => {
      try {
        const [moviesData, reviewsData, articlesData, directorsData, listsData] =
          await Promise.all([
            fetchMovies(),
            fetchReviews(),
            fetchArticles(),
            fetchDirectors(),
            fetchLists(),
          ]);

        if (moviesData) setMovies(moviesData);
        const reviewPosts = Array.isArray(reviewsData) ? reviewsData : [];
        const listPosts = Array.isArray(listsData)
          ? listsData.map((list) => ({ ...list, kind: 'list' }))
          : [];
        if (Array.isArray(reviewsData) || Array.isArray(listsData)) {
          setPosts(
            [...reviewPosts, ...listPosts].sort(
              (a, b) =>
                new Date(b.dateAdded || b.date_added || 0) -
                new Date(a.dateAdded || a.date_added || 0)
            )
          );
        }
        if (articlesData != null)
          setArticles(Array.isArray(articlesData) ? articlesData : []);
        if (Array.isArray(directorsData)) setDirectors(directorsData);
        if (Array.isArray(listsData)) setLists(listsData);
      } catch (err) {
        console.error('Error loading app data:', err);
      } finally {
        setCoreDataLoaded(true);
      }
    };

    loadAll();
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
