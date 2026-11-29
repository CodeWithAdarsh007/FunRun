begin;
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('funrun-resolve-defense', '* * * * *', 'select funrun_game.reconcile()');
commit;
