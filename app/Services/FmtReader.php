<?php

namespace App\Services;

use Exception;

class FmtReader
{
    private const NAMED_DATA = [
        0 => 'ys',      // y start
        1 => 'ye',      // y end
        2 => 'xs',      // x start
        3 => 'xe',      // x end
        4 => 'undefined', // unidentified
        5 => 'level',    // level
        6 => 'dataType', // data type
        7 => 'undefined', // unidentified
        8 => 'name',     // name
        9 => 'empty',    // empty
    ];

    private const FIRST_LINE_NAMED_DATA = [
        0 => 'yl',       // y length
        1 => 'xl',       // x length
        2 => 'undefined', // unidentified
        3 => 'level',    // level
        4 => 'dataType', // dataType
        5 => 'name',     // name
        6 => 'empty',    // empty
    ];

    private string $content;
    private array $lines = [];
    private array $data = [];
    private array $compiledData = [];
    private array $firstLineData = [];
    private string $resultTxt = '';
    private array $resultTxtData = [];
    private array $organizedData = [];
    private array $firstLineDataOrganized = [];

    /**
     * @throws Exception
     */
    public function __construct(string|array|null $file = null, string $resultTxt = "")
    {
        if ($file === null) {
            throw new Exception('Content is empty');
        }

        $this->content = $this->getFileContent($file);
        $this->resultTxt = $resultTxt;
        $this->resultTxtData = explode("\n", $this->resultTxt);
    }

    /**
     * @throws Exception
     */
    private function getFileContent(string|array $file): string
    {
        if (is_array($file) && isset($file['tmp_name'])) {
            $content = file_get_contents($file['tmp_name']);
        } else {
            $content = $file;
        }

        // Dosya encoding'ini ayarla
        mb_internal_encoding('UTF-8');
        mb_regex_encoding('UTF-8');
        $encoding = mb_detect_encoding($content, ['UTF-8', 'ISO-8859-9', 'ISO-8859-1'], true);
        
        if ($encoding !== 'UTF-8') {
            $content = mb_convert_encoding($content, 'UTF-8', $encoding);
        }
        
        return $content;
    }

    /**
     * @throws Exception
     */
    public function lines(): self
    {
        try {
            $lines = explode("\n", $this->content);
            $this->firstLineData = array_filter(explode('=', $lines[0]));
            array_shift($lines);
            $this->lines = $lines;

            foreach ($lines as $line) {
                if (trim($line) === '') {
                    continue;
                }
                $this->data[] = explode('=', $line);
            }

            return $this;
        } catch (Exception $e) {
            throw new Exception("FMT dosyası satırları işlenirken hata oluştu: " . $e->getMessage());
        }
    }

    /**
     * @throws Exception
     */
    public function compileLineData(): self
    {
        try {
            $this->compileFirstLineData();
            $this->compileContentData();
            
            return $this;
        } catch (Exception $e) {
            throw new Exception("Tanımlanamayan FMT Dosyası. Lütfen Sadece Sekonic İçin Fmt Dosyası Yükleyiniz. " . $e->getMessage());
        }
    }

    private function compileFirstLineData(): void
    {
        foreach ($this->firstLineData as $key => $value) {
            if (isset(self::FIRST_LINE_NAMED_DATA[$key])) {
                $this->firstLineDataOrganized[self::FIRST_LINE_NAMED_DATA[$key]] = trim($value);
            }
        }
    }

    private function compileContentData(): void
    {
        $this->compiledData = [];
        foreach ($this->data as $key => $value) {
            $processedLine = $this->processLine($value);
            $this->calculateDimensions($processedLine);
            $processedLine['order'] = $key + 1;
            $this->compiledData[] = $processedLine;
        }
    }

    private function processLine(array $value): array
    {
        $processedLine = [];
        foreach ($value as $k => $v) {
            if (isset(self::NAMED_DATA[$k])) {
                $processedLine[self::NAMED_DATA[$k]] = trim($v);
            }
        }
        return $processedLine;
    }

    private function calculateDimensions(array &$line): void
    {
        $line['xLength'] = intval($line['xe']) - intval($line['xs']) + 1;
        $line['yLength'] = intval($line['ye']) - intval($line['ys']) + 1;
        $line['length'] = ($line['level'] === 'D')
            ? intval($line['xe']) - intval($line['xs']) + 1
            : intval($line['ye']) - intval($line['ys']) + 1;
    }

    public function parseLine(string $line): array|false
    {
        if (trim($line) === '') {
            return false;
        }

        $lineData = [];
        $cacheLine = str_replace([" ", "\r"], [".", ""], $line);
        $compiledLength = 0;

        foreach ($this->compiledData as $information) {
            $data = substr($cacheLine, $compiledLength, $information['length']);
            $compiledLength += $information['length'];

            if ($information['name'] === "ders") {
                $lineData["lessons"][] = str_split($data);
            } else {
                $lineData[$information['name']] = str_replace(".", " ", trim($data, "."));
            }
        }

        $this->organizedData[] = $lineData;
        return $lineData;
    }

    public function parse(): self
    {
        foreach ($this->resultTxtData as $line) {
            $this->parseLine($line);
        }
        return $this;
    }

    /**
     * @throws Exception
     */
    public function getData(): array
    {
        try {
            $this->lines()->compileLineData()->parse();
            return $this->organizedData;
        } catch (Exception $e) {
            throw new Exception("FMT verisi işlenirken hata oluştu: " . $e->getMessage());
        }
    }
    

    public function renameLines()
    {
        $this->lines()->compileLineData();

        // DB'ye uygun formatta optimize edilmiş sonuç
        $prepareOptimizedResult = array_map(function ($area) {
            return [
                'y_start' => (int) $area['ys'],
                'y_end' => (int) $area['ye'],
                'x_start' => (int) $area['xs'],
                'x_end' => (int) $area['xe'],
                'x_length' => (int)$area['xLength'],
                'y_length' => (int)$area['yLength'],
                'total_length' => (int)$area['length'],
                'level' => $area['level'],
                'position' => $area['undefined'],
                'allowed_chars' => $area['dataType'],
                'format' => $area['undefined'],
                'name' => $area['name'],
                'order' => $area['order']
            ];
        }, $this->compiledData);
        $optimizedResult = [];
        foreach ($prepareOptimizedResult as $key => $value) {
            $value['name'] = $this->detectLineType($value);
            if(is_array($value['name'])) {
                $data = $value['name'];
                $value['name'] = $data['name'];
                $value['original_name'] = $data['original_name'];
            }
            if($value['name'] == "name_surname") {
                $value['allowed_chars'] = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
            }
            $optimizedResult[] = $value;
        }
        return [
            "paper" => $this->firstLineDataOrganized,
            "areas" => $optimizedResult,
        ];
    }
    public function detectLineType(array $line)
    {
        //branch
        if($line["total_length"] == 1) {
            if(str_contains($line['allowed_chars'],"ABCDEFGHIK")) {
                return "branch";
            }
        }
        //graduate
        if($line["total_length"] == 1) {
            if($line['allowed_chars'] == "M") {
                return "graduate";
            }
        }
        //school_type
        if($line["total_length"] == 1) {
            if($line['allowed_chars'] == "AM") {
                return "school_type";
            }
        }
        //classroom
        if($line["total_length"] == 2) {
            if(str_contains($line['allowed_chars'],"0123456789")) {
                return "classroom";
            }
        }
        //lesson
        if ($line['level'] == "Y" && ($line["x_length"] == 5 || $line["x_length"] == 4) && $line["total_length"] > 24) {
            return "lesson";
        }
        //identity
        if ($line['level'] == "D" && $line["total_length"] == 11) {
            return [
                "name" => "number",
                "original_name" => $line['name']
            ];
        }
        //book_number
        if($line["total_length"] == 1) {
            if(str_contains($line['allowed_chars'],"ABCDE")) {
                return "book_number";
            }
        }
        //bracket
        if($line["x_start"] == 1 && $line["y_start"] == 1 && $line["x_end"] == 1 && $line["y_end"] == 1 && $line["total_length"] == 1) {
            return "bracket";
        }
        //name_surname
        if(str_contains($line['allowed_chars'],"PRS") && str_contains($line['allowed_chars'],"EFG") && $line["total_length"] > 10) {
            return "name_surname";
        }
        // exam_type
        if($line["total_length"] == 1) {
            if($line['allowed_chars'] == "TA123") {
                return "exam_type";
            }
        }
        // area (Eşit Ağarlık,Sayısal,Sözel,Dil)
        if($line["total_length"] == 1) {
            if($line['allowed_chars'] == "1234") {
                return "area";
            }
        }
        // gender
        if($line["total_length"] == 1) {
            if(str_contains($line['allowed_chars'],"K E") || str_contains($line['allowed_chars'],"E K") || str_contains($line['allowed_chars'],"EK ") || str_contains($line['allowed_chars'],"KE ") || str_contains($line['allowed_chars']," EK") || str_contains($line['allowed_chars']," KE") ) {
                return "gender";
            }
        }
        return "unknown";

    }
    /**
     * @throws Exception
     */
    public function getFmtDetails(): array
    {
        return $this->renameLines();
    }
} 