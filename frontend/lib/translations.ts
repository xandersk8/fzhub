export const translations: any = {
    'pt-br': {
        // Navbar / Menu
        'nav_rankings': 'RANKINGS',
        'nav_register': 'REGISTRAR VOLTA',
        'nav_profile': 'PERFIL',
        'nav_admin': 'ADMIN',
        'nav_login': 'ENTRAR',

        // Home
        'home_title': 'SUPERE OS ',
        'home_subtitle': 'O hub competitivo definitivo para pilotos de Forza Motorsport e Horizon. Experimente rankings telemétricos em tempo real.',
        'home_see_rankings': 'VER RANKINGS',
        'home_join_hub': 'ENTRAR NO HUB',
        'home_drivers_online': 'PILOTOS ATIVOS',
        'home_records_verified': 'VOLTAS VERIFICADAS',
        'home_games_supported': 'JOGOS SUPORTADOS',
        'home_live_feed': 'TRANSMISSÕES AO VIVO',
        'home_hall_fame': 'HALL DA FAMA',
        'home_challenge': 'DESAFIO ATUAL',

        // Rankings
        'rank_title': 'RANKING ',
        'rank_global': 'GLOBAL',
        'rank_filter_game': 'JOGO',
        'rank_filter_track': 'CIRCUITO',
        'rank_filter_class': 'CLASSE',
        'rank_search_car': 'BUSCAR CARRO',
        'rank_tab_leaderboard': 'LÍDERES',
        'rank_tab_history': 'MEU HISTÓRICO',
        'rank_col_pos': 'POS',
        'rank_col_driver': 'PILOTO',
        'rank_col_time': 'TEMPO',
        'rank_col_car': 'CARRO & PISTA',
        'rank_col_date': 'REGISTRO',
        'rank_all_circuits': '--- TODOS OS CIRCUITOS ---',

        // Register
        'reg_title': 'REGISTRAR ',
        'reg_subtitle': 'Envie seus recordes para validação da comunidade',
        'reg_sec_car': 'CIRCUITO E CARRO',
        'reg_sec_media': 'EVIDÊNCIA (MÍDIA)',
        'reg_sec_time': 'TEMPO E NOTAS',
        'reg_label_screenshot': 'CAPTURA DE TELA (PNG/JPG)',
        'reg_label_video': 'LINK DO YOUTUBE',
        'reg_label_notes': 'NOTAS E SETUP',
        'reg_btn_submit': 'ENVIAR REGISTRO DE VOLTA',
        'reg_ai_fill': '✨ AUTO-PREENCHER COM IA (BETA)',

        // Profile
        'prof_title': 'PERFIL DO ',
        'prof_driver': 'PILOTO',
        'prof_public': 'PERFIL PÚBLICO',
        'prof_private': 'PERFIL PRIVADO',
        'prof_total_laps': 'TOTAL DE VOLTAS',
        'prof_best_lap': 'MELHOR VOLTA',
        'prof_favorite_track': 'PISTA FAVORITA',
        'prof_favorite_car': 'CARRO FAVORITO',
        'prof_evolution': 'EVOLUÇÃO DE PERFORMANCE',
        'prof_recent': 'HISTÓRICO RECENTE',
        'prof_settings': 'CONFIGURAÇÕES',
        'prof_lang_select': 'IDIOMA DO HUB',
    },
    'en': {
        // Navbar / Menu
        'nav_rankings': 'RANKINGS',
        'nav_register': 'REGISTER LAP',
        'nav_profile': 'PROFILE',
        'nav_admin': 'ADMIN',
        'nav_login': 'LOGIN',

        // Home
        'home_title': 'PUSH THE ',
        'home_subtitle': 'The definitive competitive network for Forza Motorsport and Horizon drivers. Experience real-time telemetric rankings.',
        'home_see_rankings': 'SEE RANKINGS',
        'home_join_hub': 'JOIN HUB',
        'home_drivers_online': 'ACTIVE DRIVERS',
        'home_records_verified': 'RECORDS VERIFIED',
        'home_games_supported': 'TITLES SUPPORTED',
        'home_live_feed': 'LIVE FEED',
        'home_hall_fame': 'HALL OF FAME',
        'home_challenge': 'CURRENT CHALLENGE',

        // Rankings
        'rank_title': 'GLOBAL ',
        'rank_global': 'RANKINGS',
        'rank_filter_game': 'GAME',
        'rank_filter_track': 'CIRCUIT',
        'rank_filter_class': 'CLASS',
        'rank_search_car': 'SEARCH CAR',
        'rank_tab_leaderboard': 'LEADERBOARD',
        'rank_tab_history': 'MY HISTORY',
        'rank_col_pos': 'POS',
        'rank_col_driver': 'DRIVER',
        'rank_col_time': 'LAP TIME',
        'rank_col_car': 'CAR & TRACK',
        'rank_col_date': 'RECORDED',
        'rank_all_circuits': '--- ALL CIRCUITS ---',

        // Register
        'reg_title': 'REGISTER ',
        'reg_subtitle': 'Submit your records for community validation',
        'reg_sec_car': 'CIRCUIT & CAR',
        'reg_sec_media': 'MEDIA EVIDENCE',
        'reg_sec_time': 'TIME & NOTES',
        'reg_label_screenshot': 'SCREENSHOT (PNG/JPG)',
        'reg_label_video': 'YOUTUBE LINK',
        'reg_label_notes': 'NOTES & SETUP',
        'reg_btn_submit': 'SUBMIT LAP RECORD',
        'reg_ai_fill': '✨ AI AUTO-FILL (BETA)',

        // Profile
        'prof_title': 'DRIVER ',
        'prof_driver': 'PROFILE',
        'prof_public': 'PUBLIC PROFILE',
        'prof_private': 'PRIVATE PROFILE',
        'prof_total_laps': 'TOTAL LAPS',
        'prof_best_lap': 'PERSONAL BEST',
        'prof_favorite_track': 'FAVORITE CIRCUIT',
        'prof_favorite_car': 'FAVORITE CAR',
        'prof_evolution': 'PERFORMANCE EVOLUTION',
        'prof_recent': 'RECENT HISTORY',
        'prof_settings': 'USER SETTINGS',
        'prof_lang_select': 'HUB LANGUAGE',
    }
};

export const getTranslation = (lang: string, key: string) => {
    const l = lang || 'pt-br';
    return translations[l]?.[key] || translations['en']?.[key] || key;
};
