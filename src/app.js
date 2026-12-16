import express from 'express';
import mustacheExpress from 'mustache-express';
import bodyParser from 'body-parser';
import path from 'node:path';
import router from './router.js';

const app = express();

app.use(express.static('./public'));
app.set('view engine', 'html');
app.engine('html', mustacheExpress(), '.html');
app.set('views', './views');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

app.get('/newModel.html', (req, res) => {
  res.sendFile(path.resolve('./views/newModel.html'));
});

app.use('/', router);

app.listen(3001, () => console.log('Web ready in http://localhost:3001/'));