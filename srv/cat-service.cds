using my.bookshop as my from '../db/schema';
service CatlogService{
    entity Books as projection on my.Books;
    
}